import { useLayoutEffect, useId, useRef, type ReactNode } from "react";
import { useDialogMorph } from "../../utils/useDialogMorph";
import { X } from "lucide-react";

export default function ProjectDialog({ title, onClose, expanded = false, origin, children }: { title: string | null; onClose: () => void; expanded?: boolean; origin?: HTMLElement | null; children: ReactNode }) {
  const titleId = useId();
  const ref = useRef<HTMLDialogElement>(null);
  const { remember, open, close } = useDialogMorph();
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (title && !dialog.open) { remember(origin ?? null); open(dialog); }
    else if (!title && dialog.open) dialog.close();
  }, [title, origin, remember, open]);

  return (
    <dialog ref={ref} className={`project-detail-dialog${expanded ? " project-detail-expanded" : ""}`} data-lenis-prevent aria-labelledby={title ? titleId : undefined} aria-label={title ? undefined : "Project details"} onClose={onClose} onCancel={event => { event.preventDefault(); close(event.currentTarget); }}
      onClick={event => { if (event.target === event.currentTarget) close(event.currentTarget); }}>
      {title && <div className="project-detail-inner">
        <header className="project-detail-header">
          <h2 id={titleId} className="font-funnel">{title}</h2>
          <button type="button" className="project-detail-close" aria-label="Close project details" onClick={() => { if (ref.current) close(ref.current); }}><X size={23} aria-hidden="true" /></button>
        </header>
        {children}
      </div>}
    </dialog>
  );
}
