"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";

export interface SelectOption {
  value: string;
  label: string;
}

/** 自定义下拉：与全站石板灰 + 蓝色令牌一致，键盘可访问，不溢出视口。 */
export function Select({
  id,
  value,
  onChange,
  options,
  "aria-label": ariaLabel,
  className,
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  "aria-label"?: string;
  className?: string;
}) {
  const uid = useId();
  const listId = `${id ?? uid}-list`;
  const buttonId = id ?? `${uid}-btn`;
  const rootRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => o.value === value) ?? options[0];
  const selectedIndex = Math.max(0, options.findIndex((o) => o.value === value));
  const [active, setActive] = useState(selectedIndex);

  useEffect(() => {
    if (!open) return;
    const list = listRef.current;
    const btn = btnRef.current;
    if (list && btn) placeMenu(btn, list);
    const onDoc = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
        btnRef.current?.focus();
      }
    };
    const onReposition = () => {
      if (listRef.current && btnRef.current) placeMenu(btnRef.current, listRef.current);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onReposition);
    window.addEventListener("scroll", onReposition, true);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onReposition);
      window.removeEventListener("scroll", onReposition, true);
    };
  }, [open, selectedIndex]);

  useEffect(() => {
    if (!open) return;
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  function choose(v: string) {
    onChange(v);
    setOpen(false);
    btnRef.current?.focus();
  }

  function onButtonKey(e: ReactKeyboardEvent<HTMLButtonElement>) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setActive(selectedIndex);
      setOpen(true);
    }
  }

  function onListKey(e: ReactKeyboardEvent<HTMLUListElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(options.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(0, i - 1));
    } else if (e.key === "Home") {
      e.preventDefault();
      setActive(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setActive(options.length - 1);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      const opt = options[active];
      if (opt) choose(opt.value);
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  }

  return (
    <div ref={rootRef} className={`select ${className ?? ""}`.trim()}>
      <button
        ref={btnRef}
        type="button"
        id={buttonId}
        className="select-trigger field"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={ariaLabel}
        onClick={() => { setActive(selectedIndex); setOpen((o) => !o); }}
        onKeyDown={onButtonKey}
      >
        <span className="min-w-0 truncate">{selected?.label ?? ""}</span>
        <svg className={`select-chevron ${open ? "is-open" : ""}`} width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
          <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          tabIndex={-1}
          aria-labelledby={buttonId}
          aria-activedescendant={`${listId}-opt-${active}`}
          className="select-menu"
          onKeyDown={onListKey}
        >
          {options.map((opt, i) => (
            <li
              key={opt.value}
              id={`${listId}-opt-${i}`}
              role="option"
              data-index={i}
              aria-selected={opt.value === value}
              data-active={i === active ? "true" : undefined}
              className="select-option"
              onMouseEnter={() => setActive(i)}
              onClick={() => choose(opt.value)}
            >
              {opt.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function placeMenu(trigger: HTMLElement, menu: HTMLElement) {
  const r = trigger.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const width = Math.max(r.width, 8);
  let left = r.left;
  if (left + width > vw - 8) left = Math.max(8, vw - 8 - width);
  const spaceBelow = vh - r.bottom - 8;
  const spaceAbove = r.top - 8;
  const openUp = spaceBelow < 160 && spaceAbove > spaceBelow;
  const maxH = Math.min(280, Math.max(120, openUp ? spaceAbove : spaceBelow));
  menu.style.position = "fixed";
  menu.style.zIndex = "70";
  menu.style.width = `${width}px`;
  menu.style.left = `${left}px`;
  menu.style.maxHeight = `${maxH}px`;
  menu.style.overflowY = "auto";
  if (openUp) {
    menu.style.top = "auto";
    menu.style.bottom = `${vh - r.top + 4}px`;
  } else {
    menu.style.top = `${r.bottom + 4}px`;
    menu.style.bottom = "auto";
  }
  menu.focus({ preventScroll: true });
}
