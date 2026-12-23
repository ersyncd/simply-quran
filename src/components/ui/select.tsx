"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Check, ChevronDown } from "lucide-react";

interface Option { value: string; label: string }

export function Select({ label, value, options, onChange, className = "" }: {
  label: string; value: string; options: Option[]; onChange: (value: string) => void; className?: string;
}) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const selected = Math.max(0, options.findIndex((option) => option.value === value));
  const optionId = (index: number) => `${id}-${index}`;

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const option = document.getElementById(`${id}-${active}`);
    const list = option?.parentElement;
    if (!option || !list) return;
    if (option.offsetTop < list.scrollTop) list.scrollTop = option.offsetTop;
    else if (option.offsetTop + option.offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTop = option.offsetTop + option.offsetHeight - list.clientHeight;
    }
  }, [active, id, open]);

  function choose(index: number) {
    const option = options[index];
    if (option) onChange(option.value);
    setOpen(false);
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const { key } = event;
    const current = open ? active : selected;
    if (key === "Tab") {
      if (open) choose(active);
      return;
    }
    if (key === "Escape" && open) {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
      return;
    }
    if (key === "Enter" || key === " ") {
      event.preventDefault();
      if (open) choose(active);
      else { setActive(selected); setOpen(true); }
      return;
    }
    if (["ArrowDown", "ArrowUp", "Home", "End"].includes(key)) {
      event.preventDefault();
      setOpen(true);
      if (key === "Home") setActive(0);
      else if (key === "End") setActive(options.length - 1);
      else setActive(open ? Math.max(0, Math.min(options.length - 1, current + (key === "ArrowDown" ? 1 : -1))) : selected);
      return;
    }
    if (key.length === 1 && !event.altKey && !event.ctrlKey && !event.metaKey) {
      const index = options.findIndex((option) => option.label.toLocaleLowerCase().startsWith(key.toLocaleLowerCase()));
      if (index !== -1) {
        event.preventDefault();
        setActive(index);
        setOpen(true);
      }
    }
  }

  return (
    <div ref={root} className={`control-select ${className}`}>
      <button type="button" role="combobox" aria-label={label} aria-expanded={open}
        aria-controls={`${id}-list`} aria-activedescendant={open ? optionId(active) : undefined}
        className="control-button control-secondary control-select-trigger" onKeyDown={onKeyDown}
        onBlur={() => setOpen(false)} onClick={() => { setActive(selected); setOpen(!open); }}>
        <span className="truncate">{options[selected]?.label}</span>
        <ChevronDown size={16} aria-hidden="true" />
      </button>
      <ul id={`${id}-list`} role="listbox" aria-label={label} hidden={!open} className="control-options">
        {options.map((option, index) => (
          <li key={option.value} id={optionId(index)} role="option" aria-selected={index === selected}
            data-active={index === active} onMouseDown={(event) => event.preventDefault()}
            onClick={() => choose(index)}>
            <span>{option.label}</span>
            {index === selected && <Check size={16} aria-hidden="true" />}
          </li>
        ))}
      </ul>
    </div>
  );
}
