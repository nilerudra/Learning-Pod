import React, { useLayoutEffect, useRef } from "react";
import { Rnd } from "react-rnd";
import { GripHorizontal, X } from "lucide-react";
import { FONT, LINE_HEIGHT, NOTE } from "./board";

const NO_RESIZE = {
  top: false, right: false, bottom: false, left: false,
  topRight: false, bottomRight: false, bottomLeft: false, topLeft: false,
};

// A sticky note or a piece of text that can be typed in, moved and resized
const BoardItem = ({ item, scale, active, autoFocus, onType, onFocus, onBlur, onMove, onDelete }) => {
  const note = item.type === "note";
  const ref = useRef(null);

  // Text grows with what is typed; notes keep their size and scroll
  useLayoutEffect(() => {
    if (note) return;
    ref.current.style.height = "auto";
    ref.current.style.height = `${ref.current.scrollHeight}px`;
  }, [note, item.text, item.w, item.size]);

  return (
    <Rnd
      scale={scale}
      size={{ width: item.w, height: note ? item.h : "auto" }}
      position={{ x: item.x, y: item.y }}
      dragHandleClassName="board-grip"
      cancel="button, textarea"
      enableResizing={{ ...NO_RESIZE, right: true, ...(note && { bottom: true, bottomRight: true }) }}
      minWidth={120}
      minHeight={note ? 96 : undefined}
      onDragStop={(_, { x, y }) => {
        // Keep the drag bar within reach
        const next = { x: Math.max(0, Math.round(x)), y: Math.max(note ? 0 : 36, Math.round(y)) };
        if (next.x !== item.x || next.y !== item.y) onMove(next);
      }}
      onResizeStop={(_event, _direction, element) =>
        onMove({ w: element.offsetWidth, ...(note && { h: element.offsetHeight }) })
      }
      className="group"
    >
      <div
        className={`relative h-full ${
          note
            ? "flex flex-col rounded-lg shadow-md"
            : `rounded focus-within:outline-2 focus-within:outline-dashed focus-within:outline-[var(--violet)] ${
                active ? "outline-2 outline-dashed outline-[var(--line)]" : ""
              }`
        }`}
        style={note ? { background: item.color } : undefined}
      >
        <div
          className={`board-grip flex cursor-move touch-none items-center justify-between ${
            note
              ? "h-9 shrink-0 pl-3"
              : `absolute -top-9 left-0 h-9 w-24 rounded-t bg-[var(--violet-pale)] pl-3 group-focus-within:flex group-hover:flex ${
                  active ? "" : "hidden"
                }`
          }`}
        >
          <GripHorizontal size={18} aria-hidden="true" className="opacity-60" />
          <button
            type="button"
            onClick={onDelete}
            aria-label={note ? "Delete note" : "Delete text"}
            className="grid h-9 w-9 cursor-pointer place-items-center rounded hover:bg-black/10"
          >
            <X size={17} />
          </button>
        </div>
        <textarea
          ref={ref}
          autoFocus={autoFocus}
          rows={1}
          value={item.text}
          onChange={(event) => onType(event.target.value)}
          onFocus={onFocus}
          onBlur={onBlur}
          aria-label={note ? "Note" : "Text"}
          placeholder={note ? "Write a note" : "Type here"}
          className={`block w-full resize-none bg-transparent !outline-none placeholder:text-[var(--muted)] ${
            note ? "min-h-0 flex-1" : "overflow-hidden"
          }`}
          style={{
            fontFamily: FONT,
            lineHeight: LINE_HEIGHT,
            fontSize: note ? NOTE.size : item.size,
            fontWeight: note ? 400 : 500,
            color: note ? undefined : item.color,
            padding: note ? `4px ${NOTE.pad}px ${NOTE.pad}px` : 0,
          }}
        />
      </div>
    </Rnd>
  );
};

export default BoardItem;
