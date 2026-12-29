import { useId, useState, useEffect, useRef } from 'react';
import { ACRONYMS } from '../data/baselineData';

interface AcronymTipProps {
  code: keyof typeof ACRONYMS | string;
  showFullInline?: boolean;
  className?: string;
}

/**
 * Accessible acronym tooltip/toggletip complying with WCAG 1.4.13
 * (Dismissible via Escape, Hoverable content, Persistent on focus/click)
 * Closes Dr. Omran's "No Acronym Soup" critique.
 */
export function AcronymTip({ code, showFullInline = false, className = '' }: AcronymTipProps) {
  const def = ACRONYMS[code];
  const tipId = useId();
  const [open, setOpen] = useState(false);
  const closeTimerRef = useRef<number | null>(null);
  const wrapperRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, [open]);

  if (!def) return <span className={className}>{code}</span>;

  const cancelClose = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const scheduleClose = () => {
    cancelClose();
    closeTimerRef.current = window.setTimeout(() => setOpen(false), 140);
  };

  return (
    <span
      ref={wrapperRef}
      className={`relative inline-flex items-baseline ${className}`}
      onMouseEnter={() => {
        cancelClose();
        setOpen(true);
      }}
      onMouseLeave={scheduleClose}
    >
      <button
        type="button"
        aria-describedby={open ? tipId : undefined}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        onFocus={() => {
          cancelClose();
          setOpen(true);
        }}
        onBlur={scheduleClose}
        className="inline-flex items-center gap-0.5 border-b border-dotted border-emerald-600/70 dark:border-emerald-400/60 font-semibold text-inherit hover:text-emerald-700 dark:hover:text-emerald-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 cursor-help"
      >
        <span>{def.code}</span>
        {showFullInline && <span className="font-normal text-slate-500 dark:text-slate-400"> ({def.full})</span>}
      </button>

      {open && (
        <span
          id={tipId}
          role="tooltip"
          onMouseEnter={cancelClose}
          onMouseLeave={scheduleClose}
          className="absolute bottom-full left-1/2 z-50 mb-2 w-72 -translate-x-1/2 rounded-lg border border-slate-700 bg-slate-900/95 p-3 text-left text-xs leading-relaxed text-slate-100 shadow-2xl backdrop-blur-md"
        >
          <span className="block font-semibold text-emerald-400">
            {def.code} — {def.full}
          </span>
          <span className="mt-1 block text-slate-300">{def.detail}</span>
        </span>
      )}
    </span>
  );
}
