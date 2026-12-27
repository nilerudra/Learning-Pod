import React, { useEffect, useRef } from "react";
import { toast } from "react-toastify";
import { Copy, X } from "lucide-react";
import { memberCount } from "../../utils/pods";

const PodDetails = ({ pod, onClose }) => {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(pod.unique_code);
      toast.success("Code copied");
    } catch {
      toast.error("Couldn’t copy. Select the code and copy it by hand.");
    }
  };

  const files = pod.resources?.length ?? 0;

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(event) => event.target === ref.current && ref.current.close()}
      aria-labelledby="pod-title"
      className="m-auto w-[min(92vw,26rem)] rounded-xl bg-white text-[var(--text)] backdrop:bg-[#15322c]/60"
    >
      <div className="p-6">
        <div className="flex items-start justify-between gap-3">
          <h2 id="pod-title" className="text-2xl font-bold [overflow-wrap:anywhere]">
            {pod.pod_name}
          </h2>
          <button
            type="button"
            onClick={() => ref.current.close()}
            aria-label="Close"
            className="-mr-2 -mt-1 grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-lg hover:bg-[var(--mint)]"
          >
            <X size={21} />
          </button>
        </div>
        {pod.pod_description && (
          <p className="mt-2 text-[var(--muted)] [overflow-wrap:anywhere]">{pod.pod_description}</p>
        )}
        <p className="mt-4 font-semibold">
          {memberCount(pod)}, {files} {files === 1 ? "file" : "files"}
        </p>
        {pod.unique_code && (
          <div className="mt-5 rounded-lg bg-[var(--sun-pale)] p-4">
            <p className="text-sm">Share this code to invite people</p>
            <div className="mt-1 flex items-center justify-between gap-3">
              <span className="font-mono text-xl font-bold">{pod.unique_code}</span>
              <button type="button" onClick={copy} className="lp-btn lp-btn-main !min-h-11 !px-4 !py-2">
                <Copy size={17} aria-hidden="true" /> Copy
              </button>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
};

export default PodDetails;
