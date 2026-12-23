"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Check, Undo2, X } from "lucide-react";
import { Button } from "./controls";

interface Feedback { message: string; undo?: () => void }
const NotifyContext = createContext<(feedback: Feedback) => void>(() => {});

export function useNotify() {
  return useContext(NotifyContext);
}

export function Notifications({ children }: { children: ReactNode }) {
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  function dismiss() {
    clearTimeout(timer.current);
    setFeedback(null);
  }

  function resume() {
    clearTimeout(timer.current);
    timer.current = setTimeout(dismiss, 9000);
  }

  function notify(next: Feedback) {
    setFeedback(next);
    resume();
  }

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <NotifyContext.Provider value={notify}>
      {children}
      {feedback && (
        <div className="notification" onFocus={() => clearTimeout(timer.current)} onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) resume();
        }}>
          <Check size={18} className="shrink-0 text-[var(--accent)]" aria-hidden="true" />
          <span role="status" className="flex-1">{feedback.message}</span>
          {feedback.undo && <Button variant="ghost" onClick={() => {
            feedback.undo?.();
            notify({ message: "Perubahan dibatalkan." });
          }}><Undo2 size={16} aria-hidden="true" />Urungkan</Button>}
          <Button variant="icon" aria-label="Tutup pemberitahuan" onClick={dismiss}><X size={17} aria-hidden="true" /></Button>
        </div>
      )}
    </NotifyContext.Provider>
  );
}
