"use client";

import { useId, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "./controls";

export function Disclosure({ label, children, className = "" }: {
  label: ReactNode; children: ReactNode; className?: string;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  return (
    <div className={`control-disclosure ${className}`}>
      <Button variant="ghost" className="disclosure-trigger" aria-expanded={open}
        aria-controls={id} onClick={() => setOpen(!open)}>
        <span className="inline-flex items-center gap-2">{label}</span>
        <ChevronDown size={16} aria-hidden="true" className="disclosure-chevron" />
      </Button>
      <div id={id} className="disclosure-content" data-open={open} inert={!open}>
        <div>{children}</div>
      </div>
    </div>
  );
}
