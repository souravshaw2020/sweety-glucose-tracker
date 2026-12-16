import { useEffect, useId, useRef } from "react";

import { X } from "lucide-react";

const Modal = ({ title, children, onClose, busy = false }) => {
  const dialogRef = useRef(null);

  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;

    dialog.showModal();

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      dialog.close();

      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();

        if (!busy) {
          onClose();
        }
      }}
      className="m-auto max-h-[90vh]
      w-[calc(100%-2rem)] max-w-md
      overflow-y-auto rounded-2xl
      border-0 bg-white p-0
      shadow-2xl backdrop:bg-slate-950/50
      backdrop:backdrop-blur-sm"
    >
      <div
        className="flex items-center
        justify-between border-b
        border-slate-100 px-6 py-5"
      >
        <h2
          id={titleId}
          className="text-xl font-semibold
          text-slate-900"
        >
          {title}
        </h2>

        <button
          type="button"
          disabled={busy}
          onClick={onClose}
          aria-label="Close dialog"
          className="rounded-lg p-2
          text-slate-400
          hover:bg-slate-100
          hover:text-slate-700"
        >
          <X size={20} />
        </button>
      </div>

      <div className="p-6">{children}</div>
    </dialog>
  );
};

export default Modal;
