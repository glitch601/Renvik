"use client";

import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Globe,
  Mail,
  Pencil,
  Phone,
  Plus,
  Share2,
  Trash2,
} from "lucide-react";
import {
  buildContactHref,
  SOCIAL_PLATFORM_OPTIONS,
  type ContactChannelKind,
} from "@/lib/contact-channels";

export interface AdminContactChannel {
  id: string;
  kind: ContactChannelKind;
  platform: string;
  label: string;
  value: string;
  handle: string | null;
  isActive: boolean;
  sortOrder: number;
}

interface ContactChannelsManagerProps {
  items: AdminContactChannel[];
  onRefresh: () => Promise<void>;
  onNotice: (type: "success" | "error", text: string) => void;
}

interface ContactFormState {
  kind: ContactChannelKind;
  platform: string;
  label: string;
  value: string;
  handle: string;
  isActive: boolean;
  sortOrder: number;
}

function createEmptyForm(kind: ContactChannelKind = "SOCIAL"): ContactFormState {
  if (kind === "EMAIL") {
    return {
      kind: "EMAIL",
      platform: "Email",
      label: "",
      value: "",
      handle: "",
      isActive: true,
      sortOrder: 10,
    };
  }
  if (kind === "PHONE") {
    return {
      kind: "PHONE",
      platform: "Phone",
      label: "",
      value: "",
      handle: "",
      isActive: true,
      sortOrder: 10,
    };
  }
  return {
    kind: "SOCIAL",
    platform: SOCIAL_PLATFORM_OPTIONS[0],
    label: "",
    value: "",
    handle: "",
    isActive: true,
    sortOrder: 10,
  };
}

const KIND_META: Record<
  ContactChannelKind,
  { title: string; shortLabel: string; icon: typeof Share2 }
> = {
  SOCIAL: { title: "Social Link", shortLabel: "Socials", icon: Share2 },
  EMAIL: { title: "Email Address", shortLabel: "Emails", icon: Mail },
  PHONE: { title: "Phone Number", shortLabel: "Phones", icon: Phone },
};

export function ContactChannelsManager({
  items,
  onRefresh,
  onNotice,
}: ContactChannelsManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ContactFormState>(() =>
    createEmptyForm("SOCIAL"),
  );
  const [filterKind, setFilterKind] = useState<"ALL" | ContactChannelKind>(
    "ALL",
  );
  const [isSaving, setIsSaving] = useState(false);

  const counts = useMemo(
    () => ({
      ALL: items.length,
      SOCIAL: items.filter((item) => item.kind === "SOCIAL").length,
      EMAIL: items.filter((item) => item.kind === "EMAIL").length,
      PHONE: items.filter((item) => item.kind === "PHONE").length,
    }),
    [items],
  );

  const filteredItems = useMemo(() => {
    if (filterKind === "ALL") return items;
    return items.filter((item) => item.kind === filterKind);
  }, [items, filterKind]);

  function handleKindSwitch(nextKind: ContactChannelKind) {
    setForm((prev) => ({
      ...prev,
      kind: nextKind,
      platform:
        nextKind === "EMAIL"
          ? "Email"
          : nextKind === "PHONE"
            ? "Phone"
            : SOCIAL_PLATFORM_OPTIONS.includes(
                  prev.platform as (typeof SOCIAL_PLATFORM_OPTIONS)[number],
                )
              ? prev.platform
              : SOCIAL_PLATFORM_OPTIONS[0],
      value: prev.kind === nextKind ? prev.value : "",
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSaving(true);
    try {
      const url = editingId
        ? `/api/admin/contacts/${editingId}`
        : "/api/admin/contacts";
      const method = editingId ? "PATCH" : "POST";

      const resolvedPlatform =
        form.kind === "EMAIL"
          ? "Email"
          : form.kind === "PHONE"
            ? "Phone"
            : form.platform;

      const resolvedLabel =
        form.label.trim() ||
        (form.kind === "EMAIL"
          ? "General Email"
          : form.kind === "PHONE"
            ? "Office Phone"
            : resolvedPlatform);

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: form.kind,
          platform: resolvedPlatform,
          label: resolvedLabel,
          value: form.value.trim(),
          handle: form.handle.trim() || null,
          isActive: form.isActive,
          sortOrder: Number(form.sortOrder) || 0,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        onNotice("error", data.message || "Could not save contact details.");
        return;
      }

      const savedKind = form.kind;
      setEditingId(null);
      setForm(createEmptyForm(savedKind));
      await onRefresh();
      onNotice(
        "success",
        editingId
          ? `${KIND_META[savedKind].title} updated and published.`
          : `${KIND_META[savedKind].title} added and published live.`,
      );
    } catch {
      onNotice("error", "Network error while saving contact details.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleToggleActive(item: AdminContactChannel) {
    setIsSaving(true);
    try {
      const res = await fetch(`/api/admin/contacts/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !item.isActive }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        onNotice("error", data.message || "Could not update visibility.");
        return;
      }
      await onRefresh();
      onNotice(
        "success",
        `"${item.label}" is now ${!item.isActive ? "visible on the site" : "hidden"}.`,
      );
    } catch {
      onNotice("error", "Network error while updating visibility.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(item: AdminContactChannel) {
    if (!window.confirm(`Delete "${item.label}" (${item.value})?`)) return;
    setIsSaving(true);
    try {
      const res = await fetch(`/api/admin/contacts/${item.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        onNotice("error", data.message || "Could not delete contact item.");
        return;
      }
      if (editingId === item.id) {
        setEditingId(null);
        setForm(createEmptyForm("SOCIAL"));
      }
      await onRefresh();
      onNotice("success", `Removed "${item.label}".`);
    } catch {
      onNotice("error", "Network error while deleting contact item.");
    } finally {
      setIsSaving(false);
    }
  }

  const activeKindMeta = KIND_META[form.kind];

  return (
    <div className="grid gap-6 xl:grid-cols-12">
      {/* Add / Edit Form */}
      <form
        onSubmit={handleSubmit}
        className="glass-card space-y-4 p-5 xl:col-span-5"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2
              className="font-editorial m-0 text-[17.5px] font-semibold"
              style={{ color: "var(--text)" }}
            >
              {editingId
                ? `Edit ${activeKindMeta.title}`
                : "Add Social, Email or Phone"}
            </h2>
            <p
              className="mt-0.5 mb-0 text-[12px]"
              style={{ color: "var(--muted)" }}
            >
              Published entries appear on the public homepage, footer &amp; Help
              Center
            </p>
          </div>
          {editingId ? (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(createEmptyForm("SOCIAL"));
              }}
              className="btn-secondary h-8 px-3 text-[12px]"
            >
              Cancel Edit
            </button>
          ) : null}
        </div>

        {/* Channel Kind Switcher */}
        <div>
          <span
            className="mb-1.5 block text-[12px] font-semibold"
            style={{ color: "var(--text)" }}
          >
            Entry Type
          </span>
          <div className="grid grid-cols-3 gap-2">
            {(["SOCIAL", "EMAIL", "PHONE"] as const).map((kind) => {
              const meta = KIND_META[kind];
              const Icon = meta.icon;
              const selected = form.kind === kind;
              return (
                <button
                  key={kind}
                  type="button"
                  onClick={() => handleKindSwitch(kind)}
                  className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-[12px] font-semibold transition-all"
                  style={{
                    background: selected
                      ? "linear-gradient(90deg, var(--p1), var(--p2))"
                      : "var(--input)",
                    color: selected ? "#FFFFFF" : "var(--muted)",
                    border: selected
                      ? "1px solid transparent"
                      : "1px solid var(--line)",
                  }}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{meta.title.split(" ")[0]}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Platform (Social only) */}
        {form.kind === "SOCIAL" ? (
          <div>
            <label className="mb-1 block text-[12px] font-semibold">
              Social Platform
            </label>
            <select
              value={form.platform}
              onChange={(e) => {
                const nextPlatform = e.target.value;
                setForm((prev) => ({
                  ...prev,
                  platform: nextPlatform,
                  label:
                    !prev.label || prev.label === prev.platform
                      ? nextPlatform
                      : prev.label,
                }));
              }}
              className="field-input field-input-compact"
            >
              {SOCIAL_PLATFORM_OPTIONS.map((platform) => (
                <option key={platform} value={platform}>
                  {platform}
                </option>
              ))}
            </select>
          </div>
        ) : null}

        {/* Display Label */}
        <div>
          <label className="mb-1 block text-[12px] font-semibold">
            Display Label
          </label>
          <input
            type="text"
            required
            value={form.label}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, label: e.target.value }))
            }
            placeholder={
              form.kind === "EMAIL"
                ? "e.g. Support Desk, Admissions, Partnerships"
                : form.kind === "PHONE"
                  ? "e.g. Global Desk, B2B Partnerships Line"
                  : `e.g. Official ${form.platform}`
            }
            className="field-input field-input-compact"
          />
        </div>

        {/* Value: URL / Email / Phone */}
        <div>
          <label className="mb-1 block text-[12px] font-semibold">
            {form.kind === "EMAIL"
              ? "Email Address"
              : form.kind === "PHONE"
                ? "Phone Number"
                : "Profile / Channel URL"}
          </label>
          <input
            type={
              form.kind === "EMAIL"
                ? "email"
                : form.kind === "PHONE"
                  ? "tel"
                  : "url"
            }
            required
            value={form.value}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, value: e.target.value }))
            }
            placeholder={
              form.kind === "EMAIL"
                ? "info@thetradersgulid.com"
                : form.kind === "PHONE"
                  ? "+44 20 7946 0192"
                  : "https://instagram.com/yourhandle"
            }
            className="field-input field-input-compact"
          />
        </div>

        {/* Optional Handle / Note + Sort Order */}
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-[12px] font-semibold">
              {form.kind === "SOCIAL"
                ? "Handle / Username (Optional)"
                : "Hours or Short Note (Optional)"}
            </label>
            <input
              type="text"
              value={form.handle}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, handle: e.target.value }))
              }
              placeholder={
                form.kind === "SOCIAL"
                  ? "@thetradersgulid"
                  : form.kind === "PHONE"
                    ? "Mon–Fri · 08:00–18:00 UTC"
                    : "Replies within 24 hours"
              }
              className="field-input field-input-compact"
            />
          </div>
          <div>
            <label className="mb-1 block text-[12px] font-semibold">
              Sort Order
            </label>
            <input
              type="number"
              min={0}
              max={999}
              value={form.sortOrder}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  sortOrder: Number(e.target.value) || 0,
                }))
              }
              className="field-input field-input-compact"
            />
          </div>
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-[12.5px] font-medium">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, isActive: e.target.checked }))
            }
            className="h-4 w-4 accent-[var(--p2)]"
          />
          <span>Visible on public website</span>
        </label>

        <button
          type="submit"
          disabled={isSaving}
          className="btn-primary h-10 w-full text-[13.5px]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>
            {isSaving
              ? "Saving..."
              : editingId
                ? `Update ${activeKindMeta.title}`
                : `Add ${activeKindMeta.title}`}
          </span>
        </button>
      </form>

      {/* Managed List */}
      <div className="space-y-4 xl:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            className="font-editorial m-0 text-[17.5px] font-semibold"
            style={{ color: "var(--text)" }}
          >
            Published Socials &amp; Contacts ({items.length})
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {(["ALL", "SOCIAL", "EMAIL", "PHONE"] as const).map((tab) => {
              const active = filterKind === tab;
              const label =
                tab === "ALL" ? "All" : KIND_META[tab].shortLabel;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilterKind(tab)}
                  className="cursor-pointer rounded-full px-3 py-1 text-[11.5px] font-semibold transition-all"
                  style={{
                    background: active
                      ? "linear-gradient(90deg, var(--p1), var(--p2))"
                      : "var(--card)",
                    color: active ? "#FFFFFF" : "var(--muted)",
                    border: active
                      ? "1px solid transparent"
                      : "1px solid var(--line)",
                  }}
                >
                  {label} ({counts[tab]})
                </button>
              );
            })}
          </div>
        </div>

        {filteredItems.length === 0 ? (
          <div
            className="glass-card p-6 text-[13.5px] leading-[1.6]"
            style={{ color: "var(--muted)" }}
          >
            <p className="m-0 font-semibold" style={{ color: "var(--text)" }}>
              No socials, emails, or phone numbers added yet.
            </p>
            <p className="mt-1.5 mb-0">
              Use the form on the left to add your official social media links,
              contact email addresses, and phone numbers. Nothing appears
              publicly until you add and publish them here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredItems.map((item) => {
              const Icon =
                item.kind === "EMAIL"
                  ? Mail
                  : item.kind === "PHONE"
                    ? Phone
                    : Globe;
              const href = buildContactHref(item);
              const isExternal = item.kind === "SOCIAL";

              return (
                <article
                  key={item.id}
                  className="glass-card flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold uppercase"
                        style={{
                          backgroundColor: "rgba(14, 165, 233, 0.14)",
                          color: "var(--label)",
                        }}
                      >
                        <Icon className="h-3 w-3" aria-hidden="true" />
                        {item.kind === "SOCIAL" ? item.platform : item.kind}
                      </span>
                      <span
                        className="rounded-full px-2.5 py-0.5 text-[10.5px] font-bold uppercase"
                        style={{
                          backgroundColor: item.isActive
                            ? "rgba(16, 185, 129, 0.14)"
                            : "rgba(148, 163, 184, 0.18)",
                          color: item.isActive ? "#34D399" : "var(--muted)",
                        }}
                      >
                        {item.isActive ? "Visible" : "Hidden"}
                      </span>
                      <span
                        className="text-[11px]"
                        style={{ color: "var(--muted)" }}
                      >
                        Order #{item.sortOrder}
                      </span>
                    </div>

                    <h3
                      className="font-editorial mt-2 mb-0.5 text-[15.5px] font-semibold"
                      style={{ color: "var(--text)" }}
                    >
                      {item.label}
                    </h3>

                    <a
                      href={href}
                      target={isExternal ? "_blank" : undefined}
                      rel={isExternal ? "noopener noreferrer" : undefined}
                      className="inline-flex max-w-full items-center gap-1 break-all text-[12.5px] font-medium no-underline hover:underline"
                      style={{ color: "var(--label)" }}
                    >
                      <span>{item.value}</span>
                      {isExternal ? (
                        <ArrowUpRight
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                      ) : null}
                    </a>

                    {item.handle ? (
                      <p
                        className="mt-1 mb-0 text-[12px]"
                        style={{ color: "var(--muted)" }}
                      >
                        {item.handle}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(item)}
                      disabled={isSaving}
                      className="btn-secondary h-8 px-2.5 text-[12px]"
                    >
                      {item.isActive ? "Hide" : "Show"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(item.id);
                        setForm({
                          kind: item.kind,
                          platform: item.platform,
                          label: item.label,
                          value: item.value,
                          handle: item.handle ?? "",
                          isActive: item.isActive,
                          sortOrder: item.sortOrder,
                        });
                      }}
                      className="btn-secondary h-8 px-2.5 text-[12px]"
                      aria-label={`Edit ${item.label}`}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      disabled={isSaving}
                      className="btn-secondary h-8 px-2.5 text-[12px]"
                      style={{ color: "#FB7185" }}
                      aria-label={`Delete ${item.label}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
