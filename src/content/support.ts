export const SUPPORT_TICKET_CATEGORIES = [
  "Verification code",
  "Account access",
  "Courses & progress",
  "Enrollment & cohorts",
  "Partnerships & sponsorship",
  "Technical issue",
  "Other",
] as const;

export type SupportTicketCategory = (typeof SUPPORT_TICKET_CATEGORIES)[number];
