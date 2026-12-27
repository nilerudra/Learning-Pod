import React, { useEffect, useRef, useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import { extent, toCanvas } from "./board";

const Preview = ({ items }) => {
  const ref = useRef(null);
  useEffect(() => {
    let current = true;
    const draw = () => {
      if (!current) return;
      const { width, height } = extent(items);
      const scale = Math.min(320 / Math.max(width + 24, 640), 180 / Math.max(height + 24, 360));
      ref.current?.replaceChildren(toCanvas(items, scale, 320 / scale, 180 / scale, draw));
    };
    draw();
    return () => {
      current = false;
    };
  }, [items]);
  return (
    <span
      ref={ref}
      aria-hidden="true"
      className="block aspect-video overflow-hidden rounded-t-xl border-b border-[var(--line)] [&>canvas]:h-full [&>canvas]:w-full"
    />
  );
};

const BoardList = ({ boards, currentId, onOpen, onNew, onDelete, onClose }) => {
  const ref = useRef(null);
  const [askDelete, setAskDelete] = useState(null);

  useEffect(() => {
    if (!ref.current.open) ref.current.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(event) => event.target === ref.current && ref.current.close()}
      aria-labelledby="boards-title"
      className="m-auto max-h-[85dvh] w-[min(94vw,48rem)] rounded-xl bg-[#f5faf7] text-[var(--text)] backdrop:bg-[#15322c]/60"
    >
      <div className="p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 id="boards-title" className="text-2xl font-bold">
            My boards
          </h2>
          <button
            type="button"
            onClick={() => ref.current.close()}
            aria-label="Close"
            className="-mr-2 grid h-11 w-11 cursor-pointer place-items-center rounded-lg hover:bg-[var(--mint)]"
          >
            <X size={21} />
          </button>
        </div>
        <p className="text-[var(--muted)]">Saved in this browser, on this device only.</p>
        <button type="button" onClick={onNew} className="lp-btn lp-btn-main mt-4">
          <Plus size={18} aria-hidden="true" /> New board
        </button>
        {boards.length === 0 ? (
          <p className="mt-6">Nothing here yet. Your board is saved as soon as you draw on it.</p>
        ) : (
          <ul className="mt-5 grid gap-4 sm:grid-cols-2">
            {boards.map((board) => (
              <li
                key={board.id}
                className={`min-w-0 rounded-xl border bg-white ${
                  board.id === currentId ? "border-[var(--violet)]" : "border-[var(--line)]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => onOpen(board)}
                  className="block w-full cursor-pointer rounded-t-xl text-left hover:text-[var(--violet)]"
                >
                  <Preview items={board.items} />
                  <span className="block truncate px-4 pt-3 font-semibold">
                    {board.name || "Untitled board"}
                  </span>
                </button>
                <div className="flex min-h-12 items-center justify-between gap-2 pb-1 pl-4 pr-1 text-sm">
                  {askDelete === board.id ? (
                    <>
                      <span>Delete for good?</span>
                      <span className="flex">
                        <button
                          type="button"
                          onClick={() => onDelete(board.id)}
                          className="min-h-11 cursor-pointer px-3 font-semibold text-[#a8321a] hover:underline"
                        >
                          Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setAskDelete(null)}
                          className="min-h-11 cursor-pointer px-3 font-semibold hover:underline"
                        >
                          Keep
                        </button>
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="text-[var(--muted)]">
                        {new Date(board.updatedAt).toLocaleDateString(undefined, {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                      <button
                        type="button"
                        onClick={() => setAskDelete(board.id)}
                        aria-label={`Delete ${board.name || "Untitled board"}`}
                        className="grid h-11 w-11 cursor-pointer place-items-center rounded-lg text-[var(--muted)] hover:bg-[var(--mint)] hover:text-[var(--text)]"
                      >
                        <Trash2 size={18} />
                      </button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </dialog>
  );
};

export default BoardList;
