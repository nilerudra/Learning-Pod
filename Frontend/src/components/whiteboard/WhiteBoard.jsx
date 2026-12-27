import React, { useCallback, useEffect, useLayoutEffect, useReducer, useRef, useState } from "react";
import { Navigate } from "react-router-dom";
import { v4 as uuid } from "uuid";
import {
  Download,
  Eraser,
  Hand,
  LayoutGrid,
  Pencil,
  Redo2,
  StickyNote,
  Trash2,
  Type,
  Undo2,
} from "lucide-react";
import { deleteBoard, drawInk, drawStroke, extent, loadBoards, saveBoard, toCanvas } from "./board";
import BoardItem from "./BoardItem";
import BoardList from "./BoardList";
import "../ui.css";

const TOOLS = [
  ["pen", Pencil, "Pen", "b"],
  ["eraser", Eraser, "Eraser", "e"],
  ["text", Type, "Text", "t"],
  ["note", StickyNote, "Note", "n"],
  ["move", Hand, "Move", "v"],
];

const INKS = [
  ["#15322c", "Black"],
  ["#6540e8", "Violet"],
  ["#1c78d4", "Blue"],
  ["#12a06b", "Green"],
  ["#e0482a", "Red"],
  ["#f0a500", "Orange"],
];

const PAPERS = [
  ["#ffe58a", "Yellow"],
  ["#ffd0c2", "Pink"],
  ["#d8ccff", "Violet"],
  ["#c3e0ff", "Blue"],
  ["#bdebd1", "Green"],
];

// Name, line width, text size
const SIZES = [
  ["Small", 3, 18],
  ["Medium", 6, 26],
  ["Large", 14, 40],
];

const HISTORY = 100;
const blank = () => ({ id: uuid(), name: "", items: [] });

function reducer(state, action) {
  const { items, past } = state;
  switch (action.type) {
    case "open":
      return { items: action.items, past: [], future: [] };
    // A change that can be undone
    case "commit":
      return { items: action.change(items), past: [...past, items].slice(-HISTORY), future: [] };
    // Typing: shown at once, made undoable by "checkpoint" when the box loses focus
    case "live":
      return { ...state, items: action.change(items), future: [] };
    case "checkpoint":
      return { ...state, past: [...past, action.items].slice(-HISTORY) };
    // An empty text box disappears, along with the undo step that added it
    case "drop": {
      const isNew = !past.at(-1)?.some(({ id }) => id === action.id);
      return {
        ...state,
        items: items.filter(({ id }) => id !== action.id),
        past: isNew ? past.slice(0, -1) : past,
      };
    }
    case "undo":
      if (!past.length) return state;
      return { items: past.at(-1), past: past.slice(0, -1), future: [items, ...state.future] };
    case "redo": {
      const [next, ...future] = state.future;
      return next ? { items: next, past: [...past, items], future } : state;
    }
    default:
      return state;
  }
}

const Board = () => {
  const [first] = useState(() => loadBoards()[0] ?? blank());
  const [boardId, setBoardId] = useState(first.id);
  const [name, setName] = useState(first.name);
  const [{ items, past, future }, dispatch] = useReducer(reducer, {
    items: first.items,
    past: [],
    future: [],
  });

  const [tool, setTool] = useState("pen");
  const [ink, setInk] = useState(INKS[0][0]);
  const [paper, setPaper] = useState(PAPERS[0][0]);
  const [size, setSize] = useState(1);
  const [newId, setNewId] = useState(null); // the box to put the cursor in
  const [boards, setBoards] = useState(null); // filled while the list is open
  const [full, setFull] = useState(false);
  const [view, setView] = useState({ width: 0, height: 0, scale: 1 });

  const areaRef = useRef(null);
  const canvasRef = useRef(null);
  const stroke = useRef(null); // the line being drawn
  const beforeTyping = useRef(null);
  const itemsRef = useRef(items);
  itemsRef.current = items;

  // ---- Fit the board to the space, shrinking it if something would be cut off ----
  const fit = useCallback(() => {
    const { clientWidth: width, clientHeight: height } = areaRef.current;
    const used = extent(itemsRef.current);
    const scale = Math.min(1, width / (used.width || 1), height / (used.height || 1));
    setView({ width, height, scale });
  }, []);

  useLayoutEffect(() => {
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(areaRef.current);
    return () => observer.disconnect();
  }, [fit, boardId]);

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(view.width * ratio);
    canvas.height = Math.round(view.height * ratio);
    const ctx = canvas.getContext("2d");
    ctx.scale(ratio * view.scale, ratio * view.scale);
    drawInk(ctx, items, fit); // fitting again also redraws once an old image has loaded
    if (stroke.current) drawStroke(ctx, stroke.current);
  }, [items, view, fit]);

  useLayoutEffect(redraw, [redraw]);

  // ---- Save by itself, shortly after each change ----
  const saved = useRef({ id: first.id, items: first.items, name: first.name });
  const latest = useRef(null);
  latest.current = { id: boardId, name, items };

  const save = useCallback(() => {
    const board = latest.current;
    const last = saved.current;
    if (board.id === last.id && board.items === last.items && board.name === last.name) return;
    try {
      saveBoard({ ...board, name: board.name.trim() });
      saved.current = board;
      setFull(false);
    } catch (error) {
      console.error("Error saving board:", error);
      setFull(true);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(save, 400);
    return () => clearTimeout(timer);
  }, [items, name, save]);

  useEffect(() => {
    window.addEventListener("pagehide", save);
    return () => {
      window.removeEventListener("pagehide", save);
      save();
    };
  }, [save]);

  const open = (board) => {
    save();
    saved.current = { id: board.id, items: board.items, name: board.name };
    setBoardId(board.id);
    setName(board.name);
    dispatch({ type: "open", items: board.items });
    setBoards(null);
    setNewId(null);
  };

  const remove = (id) => {
    deleteBoard(id);
    if (id === boardId) {
      // Start clean without saving the deleted board again
      const board = blank();
      saved.current = board;
      setBoardId(board.id);
      setName("");
      dispatch({ type: "open", items: board.items });
    }
    setBoards(loadBoards());
  };

  const download = () => {
    toCanvas(items, 2, 400, 300).toBlob((blob) => {
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `${name.trim() || "Untitled board"}.png`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    });
  };

  // ---- Drawing, with a mouse, finger or pen ----
  const pointAt = (event) => {
    const box = canvasRef.current.getBoundingClientRect();
    return [event.clientX - box.left, event.clientY - box.top].map((n) =>
      Math.round(n / view.scale)
    );
  };

  const onPointerDown = (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    const [x, y] = pointAt(event);

    if (tool === "pen" || tool === "eraser") {
      document.activeElement?.blur();
      event.currentTarget.setPointerCapture(event.pointerId);
      const erase = tool === "eraser";
      stroke.current = {
        id: uuid(),
        type: "stroke",
        color: ink,
        size: SIZES[size][1] * (erase ? 4 : 1),
        erase,
        points: [x, y, x, y],
      };
      redraw();
    } else if (tool === "text" || tool === "note") {
      event.preventDefault(); // keeps the cursor in the new box
      document.activeElement?.blur();
      const note = tool === "note";
      const width = note ? 200 : 260;
      const right = view.width / view.scale;
      const bottom = view.height / view.scale;
      const item = {
        id: uuid(),
        type: tool,
        x: Math.max(0, Math.min(x, right - width - 8)),
        y: note ? Math.max(0, Math.min(y, bottom - 168)) : Math.max(36, y - 12),
        w: width,
        text: "",
        ...(note ? { h: 160, color: paper } : { size: SIZES[size][2], color: ink }),
      };
      dispatch({ type: "commit", change: (list) => [...list, item] });
      setNewId(item.id);
      setTool("move");
    }
  };

  const onPointerMove = (event) => {
    if (!stroke.current || !event.isPrimary) return;
    const { points } = stroke.current;
    const [x, y] = pointAt(event);
    if (x === points.at(-2) && y === points.at(-1)) return;
    // Draw only the new piece; the smooth line replaces it at the end
    const ctx = canvasRef.current.getContext("2d");
    drawStroke(ctx, { ...stroke.current, points: [...points.slice(-2), x, y] });
    points.push(x, y);
  };

  const onPointerUp = () => {
    if (!stroke.current) return;
    const done = stroke.current;
    stroke.current = null;
    dispatch({ type: "commit", change: (list) => [...list, done] });
  };

  const patch = (id, values) => (list) =>
    list.map((item) => (item.id === id ? { ...item, ...values } : item));

  const onItemBlur = (id) => {
    const before = beforeTyping.current;
    beforeTyping.current = null;
    const now = itemsRef.current.find((item) => item.id === id);
    if (!now) return;
    if (now.type === "text" && !now.text.trim()) {
      dispatch({ type: "drop", id });
      return;
    }
    const old = before?.find((item) => item.id === id);
    // A new box and its first words are one undo step
    if (old?.text && old.text !== now.text) dispatch({ type: "checkpoint", items: before });
  };

  // ---- Keyboard shortcuts, except while typing ----
  useEffect(() => {
    const onKey = (event) => {
      if (event.target.closest?.("input, textarea, dialog")) return;
      const letter = event.key.toLowerCase();
      if (event.ctrlKey || event.metaKey) {
        if (letter === "z") dispatch({ type: event.shiftKey ? "redo" : "undo" });
        else if (letter === "y") dispatch({ type: "redo" });
        else return;
        event.preventDefault();
      } else if (!event.altKey) {
        const match = TOOLS.find(([, , , shortcut]) => shortcut === letter);
        if (match) setTool(match[0]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const iconButton =
    "grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-lg hover:bg-[var(--mint)] max-sm:w-9 disabled:cursor-default disabled:opacity-35 disabled:hover:bg-transparent";
  const swatches = tool === "note" ? PAPERS : INKS;
  const color = tool === "note" ? paper : ink;
  const setColor = tool === "note" ? setPaper : setInk;

  return (
    <div className="ui app-fill flex flex-col bg-white">
      <div className="flex items-center gap-1 border-b border-[var(--line)] px-2 py-1.5 sm:px-4">
        <h1 className="sr-only">Whiteboard</h1>
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          aria-label="Board name"
          placeholder="Untitled board"
          className="lp-display min-h-11 w-full min-w-0 max-w-sm rounded-lg px-2 text-lg font-bold placeholder:text-[var(--muted)] hover:bg-[var(--mint)]"
        />
        <div className="ml-auto flex shrink-0 gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => {
              save();
              setBoards(loadBoards());
            }}
            aria-label="My boards"
            title="My boards"
            className="flex h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-2 font-semibold hover:bg-[var(--mint)]"
          >
            <LayoutGrid size={20} aria-hidden="true" />
            <span className="hidden sm:inline">My boards</span>
          </button>
          <button
            type="button"
            onClick={download}
            disabled={items.length === 0}
            aria-label="Download as a picture"
            title="Download as a picture"
            className="flex h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-2 font-semibold hover:bg-[var(--mint)] disabled:cursor-default disabled:opacity-35"
          >
            <Download size={20} aria-hidden="true" />
            <span className="hidden sm:inline">Download</span>
          </button>
        </div>
      </div>

      <div
        role="toolbar"
        aria-label="Drawing tools"
        className="flex flex-wrap items-center gap-x-5 gap-y-1 border-b border-[var(--line)] bg-[#f5faf7] px-2 py-1.5 sm:px-4"
      >
        <div className="flex gap-0.5">
          {TOOLS.map(([id, Icon, label, shortcut]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTool(id)}
              aria-pressed={tool === id}
              aria-label={label}
              title={`${label} (${shortcut.toUpperCase()})`}
              className={`flex h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-2.5 font-medium max-sm:w-[2.4rem] max-sm:min-w-0 max-sm:px-0 ${
                tool === id ? "bg-[var(--violet)] text-white" : "hover:bg-[var(--mint)]"
              }`}
            >
              <Icon size={20} aria-hidden="true" />
              <span className="hidden xl:inline">{label}</span>
            </button>
          ))}
        </div>

        <div className="flex max-sm:order-last">
          {tool !== "eraser" && tool !== "move" &&
            swatches.map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setColor(value)}
                aria-label={label}
                aria-pressed={color === value}
                title={label}
                className="grid h-11 w-9 cursor-pointer place-items-center rounded-lg"
              >
                <span
                  className={`h-6 w-6 rounded-full ring-offset-2 ring-offset-[#f5faf7] ${
                    color === value ? "ring-2 ring-[var(--violet)]" : ""
                  }`}
                  style={{ background: value }}
                />
              </button>
            ))}
          {tool !== "note" && tool !== "move" &&
            SIZES.map(([label], i) => (
              <button
                key={label}
                type="button"
                onClick={() => setSize(i)}
                aria-label={label}
                aria-pressed={size === i}
                title={label}
                className={`grid h-11 w-10 cursor-pointer place-items-center rounded-lg first:ml-0 ${
                  size === i ? "bg-[var(--violet-pale)]" : "hover:bg-[var(--mint)]"
                }`}
              >
                <span
                  className="rounded-full bg-[var(--text)]"
                  style={{ width: 6 + i * 6, height: 6 + i * 6 }}
                />
              </button>
            ))}
          {tool === "move" && (
            <p className="flex min-h-11 items-center px-2 text-sm text-[var(--muted)]">
              Drag notes and text by their top bar.
            </p>
          )}
        </div>

        <div className="ml-auto flex">
          <button type="button" onClick={() => dispatch({ type: "undo" })} disabled={!past.length} aria-label="Undo" title="Undo (Ctrl+Z)" className={iconButton}>
            <Undo2 size={20} />
          </button>
          <button type="button" onClick={() => dispatch({ type: "redo" })} disabled={!future.length} aria-label="Redo" title="Redo (Ctrl+Y)" className={iconButton}>
            <Redo2 size={20} />
          </button>
          <button
            type="button"
            onClick={() => dispatch({ type: "commit", change: () => [] })}
            disabled={!items.length}
            aria-label="Clear the board"
            title="Clear the board"
            className={iconButton}
          >
            <Trash2 size={20} />
          </button>
        </div>
      </div>

      {full && (
        <p role="alert" className="bg-[#ffe6df] px-4 py-2.5">
          This browser has no room left, so your latest changes aren’t saved. Download this board, or
          delete old ones in My boards.
        </p>
      )}

      <div
        ref={areaRef}
        className="relative min-h-0 flex-1 overflow-hidden bg-[radial-gradient(#d5e4dc_1.2px,transparent_1.2px)] bg-[length:24px_24px]"
      >
        <canvas
          ref={canvasRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          aria-label="Drawing area"
          className={`absolute inset-0 h-full w-full touch-none ${
            { pen: "cursor-crosshair", eraser: "cursor-cell", text: "cursor-text", note: "cursor-copy" }[tool] ?? ""
          }`}
        />
        {items.length === 0 && (
          <p className="pointer-events-none absolute inset-0 grid place-content-center p-6 text-center text-lg text-[var(--muted)]">
            Draw, type or add a note. Your board saves itself.
          </p>
        )}
        <div className="absolute left-0 top-0 origin-top-left" style={{ transform: `scale(${view.scale})` }}>
          {items
            .filter(({ type }) => type === "note" || type === "text")
            .map((item) => (
              <BoardItem
                key={item.id}
                item={item}
                scale={view.scale}
                active={tool === "move"}
                autoFocus={item.id === newId}
                onType={(text) => dispatch({ type: "live", change: patch(item.id, { text }) })}
                onFocus={() => (beforeTyping.current = itemsRef.current)}
                onBlur={() => onItemBlur(item.id)}
                onMove={(values) => dispatch({ type: "commit", change: patch(item.id, values) })}
                onDelete={() =>
                  dispatch({
                    type: "commit",
                    change: (list) => list.filter(({ id }) => id !== item.id),
                  })
                }
              />
            ))}
        </div>
      </div>

      {boards && (
        <BoardList
          boards={boards}
          currentId={boardId}
          onOpen={open}
          onNew={() => open(blank())}
          onDelete={remove}
          onClose={() => setBoards(null)}
        />
      )}
    </div>
  );
};

const WhiteBoard = () =>
  localStorage.getItem("userId") ? <Board /> : <Navigate to="/" replace />;

export default WhiteBoard;
