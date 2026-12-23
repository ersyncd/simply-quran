import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { ComponentProps, CSSProperties, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost" | "icon";

export function Button({ className = "", variant = "secondary", type = "button", ...props }: ComponentProps<"button"> & { variant?: Variant }) {
  return <button type={type} className={`control-button control-${variant} ${className}`} {...props} />;
}

export function TextField({ className = "", icon, action, ...props }: ComponentProps<"input"> & { icon?: ReactNode; action?: ReactNode }) {
  return (
    <div className={`control-field ${className}`}>
      {icon}
      <input {...props} />
      {action}
    </div>
  );
}

export function Slider({ min = 0, max = 100, value, onChange, className = "", ...props }:
  Omit<ComponentProps<"input">, "type" | "value" | "min" | "max" | "onChange"> & {
    min?: number; max?: number; value: number; onChange: (value: number) => void;
  }) {
  const fill = max > min ? Math.max(0, Math.min(100, (value - min) / (max - min) * 100)) : 0;
  return <input type="range" min={min} max={max} value={value}
    onChange={(event) => onChange(event.currentTarget.valueAsNumber)}
    style={{ "--slider-fill": `${fill}%` } as CSSProperties} className={`control-slider ${className}`} {...props} />;
}

export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link href={href} scroll={href.includes("#") ? false : undefined} className="control-button control-ghost w-fit"><ArrowLeft size={17} aria-hidden="true" />{children}</Link>;
}

export function LoadingStatus({ children }: { children: ReactNode }) {
  return <div role="status" className="loading-status col-span-full"><span className="loading-track" aria-hidden="true" />{children}</div>;
}

export function Notice({ children }: { children: ReactNode }) {
  return <div role="alert" className="control-notice col-span-full">{children}</div>;
}
