import type { ReactNode } from "react";

interface LaptopFrameProps {
  children: ReactNode;
  className?: string;
}

/**
 * Purely presentational flat-front laptop shell.
 * All decorative hardware parts are hidden from assistive technology.
 */
export function LaptopFrame({ children, className = "" }: LaptopFrameProps) {
  return (
    <div className={className ? `laptop-frame ${className}` : "laptop-frame"}>
      <div className="laptop-lid">
        <div className="laptop-camera" aria-hidden="true" />
        <div className="laptop-screen">{children}</div>
      </div>
      <div className="laptop-base" aria-hidden="true">
        <div className="laptop-notch" />
      </div>
    </div>
  );
}
