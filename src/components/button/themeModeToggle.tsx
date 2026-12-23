"use client";

import { useEffect, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/controls";

const modes = [
  { value: "system", label: "Otomatis", Icon: Monitor },
  { value: "light", label: "Terang", Icon: Sun },
  { value: "dark", label: "Gelap", Icon: Moon },
];

export function ModeToggle({ compact = false }: { compact?: boolean }) {
  const { setTheme, theme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <div role="group" aria-label="Tema" className="inline-flex w-fit gap-0.5 rounded-xl border border-[var(--edge)] bg-[var(--surface)] p-0.5">
      {modes.map(({ value, label, Icon }) => (
        <Button key={value} variant={compact ? "icon" : "ghost"} aria-label={label}
          aria-pressed={(mounted ? theme ?? "system" : "system") === value} title={label}
          onClick={() => setTheme(value)} className={compact ? "!min-h-9 !w-9" : ""}>
          <Icon size={17} aria-hidden="true" />
          {!compact && <span>{label}</span>}
        </Button>
      ))}
    </div>
  );
}
