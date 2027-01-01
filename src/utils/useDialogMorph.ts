import { useCallback, useEffect, useRef } from "react";

/** Animate native dialogs without replacing their focus trap or top-layer behavior. */
export function useDialogMorph() {
  const source = useRef<HTMLElement | null>(null);
  const animation = useRef<Animation | null>(null);
  const closing = useRef(false);
  const remember = useCallback((element: HTMLElement | null) => { source.current = element; }, []);
  const geometry = useCallback((dialog: HTMLDialogElement) => {
    const opener = source.current;
    if (!opener?.isConnected || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !dialog.animate) return null;
    const from = opener.getBoundingClientRect(), to = dialog.getBoundingClientRect();
    if (!from.width || !from.height || !to.width || !to.height || from.bottom < 0 || from.top > innerHeight) return null;
    return {
      transform: `translate(${from.x + from.width / 2 - to.x - to.width / 2}px, ${from.y + from.height / 2 - to.y - to.height / 2}px) scale(${from.width / to.width}, ${from.height / to.height})`,
      opacity: .65,
      borderRadius: getComputedStyle(opener).borderRadius,
    };
  }, []);
  const open = useCallback((dialog: HTMLDialogElement) => {
    if (dialog.open) return;
    closing.current = false;
    dialog.dataset.morph = "true";
    delete dialog.dataset.morphClosing;
    dialog.showModal();
    const start = geometry(dialog);
    if (start) animation.current = dialog.animate([start, { transform: "none", opacity: 1, borderRadius: getComputedStyle(dialog).borderRadius }], { duration: 340, easing: "cubic-bezier(.22,1,.36,1)" });
    else if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches && dialog.animate) {
      animation.current = dialog.animate([{ opacity: 0, transform: "translateY(10px) scale(.98)" }, { opacity: 1, transform: "none" }], {duration: 220, easing: "ease-out"});
    }
  }, [geometry]);
  const close = useCallback((dialog: HTMLDialogElement) => {
    if (!dialog.open || closing.current) return;
    closing.current = true;
    const currentStyle = getComputedStyle(dialog);
    const current = { transform: currentStyle.transform, opacity: Number(currentStyle.opacity), borderRadius: currentStyle.borderRadius };
    animation.current?.cancel();
    const end = geometry(dialog);
    if (!end) { dialog.close(); return; }
    dialog.dataset.morphClosing = "true";
    const a = dialog.animate([current, end], { duration: 240, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" });
    animation.current = a;
    a.onfinish = () => { dialog.close(); a.cancel(); delete dialog.dataset.morphClosing; };
  }, [geometry]);
  useEffect(() => () => { animation.current?.cancel(); }, []);
  return { remember, open, close };
}
