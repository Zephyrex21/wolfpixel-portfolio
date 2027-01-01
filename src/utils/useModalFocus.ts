import { useEffect, type RefObject } from "react";

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function useModalFocus(open: boolean, ref: RefObject<HTMLElement>, initial?: string) {
  useEffect(() => {
    if (!open || !ref.current) return;
    const dialog = ref.current;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialog.dataset.dialogActive = "true";
    const tabbables = () => Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE))
      .filter(el => el.tabIndex >= 0 && el.getClientRects().length > 0);
    const focusFirst = () => (initial && dialog.querySelector<HTMLElement>(initial) || tabbables()[0] || dialog).focus({ preventScroll: true });
    const isTop = () => Array.from(document.querySelectorAll("[data-dialog-active]")).at(-1) === dialog;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || !isTop()) return;
      const items = tabbables();
      const first = items[0], last = items.at(-1);
      if (!first || !last) { event.preventDefault(); dialog.focus(); return; }
      if (!dialog.contains(document.activeElement) || (event.shiftKey && document.activeElement === first) || (!event.shiftKey && document.activeElement === last)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
    };
    const onFocus = (event: FocusEvent) => {
      if (isTop() && !dialog.contains(event.target as Node)) focusFirst();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("focusin", onFocus);
    // Focus immediately after the dialog is committed; a deferred frame can steal focus from a fast keyboard interaction.
    if (isTop() && !dialog.contains(document.activeElement)) focusFirst();
    return () => {
      delete dialog.dataset.dialogActive;
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("focusin", onFocus);
      if (!document.querySelector("[data-dialog-active]")) {
        const target = previous?.isConnected && !previous.closest('[role="dialog"]') ? previous : document.querySelector<HTMLElement>('[aria-label="Open command palette"]');
        target?.focus({ preventScroll: true });
      }
    };
  }, [open, ref, initial]);
}
