import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

export default function ProjectDialog({ title, onClose, expanded = false, children }: { title: string | null; onClose: () => void; expanded?: boolean; children: ReactNode }) {
  const titleId = useId();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (title && !dialog.open) dialog.showModal();
    else if (!title && dialog.open) dialog.close();
  }, [title]);

  return (
    <dialog ref={ref} className={`project-detail-dialog${expanded ? " project-detail-expanded" : ""}`} data-lenis-prevent aria-labelledby={title ? titleId : undefined} aria-label={title ? undefined : "Project details"} onClose={onClose}
      onClick={event => { if (event.target === event.currentTarget) ref.current?.close(); }}>
      {title && <div className="project-detail-inner">
        <header className="project-detail-header">
          <h2 id={titleId} className="font-funnel">{title}</h2>
          <button type="button" className="project-detail-close" aria-label="Close project details" onClick={() => ref.current?.close()}><X size={23} aria-hidden="true" /></button>
        </header>
        {children}
      </div>}
    </dialog>
  );
}
