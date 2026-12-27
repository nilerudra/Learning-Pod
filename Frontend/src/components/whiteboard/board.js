// Drawing and saving for the whiteboard. A board is { id, name, updatedAt, items }. Items are:
//   { id, type: "stroke", color, size, erase, points: [x, y, x, y, …] }
//   { id, type: "text", x, y, w, size, color, text }
//   { id, type: "note", x, y, w, h, color, text }
//   { id, type: "image", src }   a board saved by the first version of the whiteboard

export const FONT = '"Instrument Sans", system-ui, sans-serif';
export const LINE_HEIGHT = 1.35;
export const NOTE = { size: 16, pad: 12, top: 40 }; // top leaves room for the drag bar

const images = new Map();

// Returns the image once it has loaded; calls onLoad when it does
function getImage(src, onLoad) {
  let image = images.get(src);
  if (!image) {
    image = new Image();
    image.src = src;
    images.set(src, image);
  }
  if (image.complete && image.naturalWidth) return image;
  if (onLoad) image.addEventListener("load", onLoad, { once: true });
  return null;
}

export function drawStroke(ctx, { points, color, size, erase }) {
  ctx.save();
  ctx.globalCompositeOperation = erase ? "destination-out" : "source-over";
  ctx.strokeStyle = color;
  ctx.lineWidth = size;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(points[0], points[1]);
  // Curve through the middle of each pair of points, so lines look smooth
  for (let i = 2; i < points.length - 2; i += 2) {
    const [x, y, nextX, nextY] = points.slice(i, i + 4);
    ctx.quadraticCurveTo(x, y, (x + nextX) / 2, (y + nextY) / 2);
  }
  ctx.lineTo(points.at(-2), points.at(-1));
  ctx.stroke();
  ctx.restore();
}

// Strokes and old images; text and notes are shown as real text boxes above the canvas
export function drawInk(ctx, items, onLoad) {
  for (const item of items) {
    if (item.type === "stroke") drawStroke(ctx, item);
    if (item.type === "image") {
      const image = getImage(item.src, onLoad);
      if (!image) continue;
      // The first version had a dark board with white ink
      ctx.fillStyle = "#111827";
      ctx.fillRect(0, 0, image.naturalWidth, image.naturalHeight);
      ctx.drawImage(image, 0, 0);
    }
  }
}

function wrap(ctx, text, width) {
  const lines = [];
  for (const paragraph of text.split("\n")) {
    let line = "";
    for (const word of paragraph.split(" ")) {
      const longer = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(longer).width > width) {
        lines.push(line);
        line = word;
      } else {
        line = longer;
      }
    }
    lines.push(line);
  }
  return lines;
}

function drawWords(ctx, item) {
  const note = item.type === "note";
  const size = note ? NOTE.size : item.size;
  ctx.save();
  if (note) {
    ctx.fillStyle = item.color;
    ctx.fillRect(item.x, item.y, item.w, item.h);
    ctx.beginPath();
    ctx.rect(item.x, item.y, item.w, item.h);
    ctx.clip();
  }
  ctx.font = `${note ? 400 : 500} ${size}px ${FONT}`;
  ctx.fillStyle = note ? "#15322c" : item.color;
  ctx.textBaseline = "middle";
  const left = item.x + (note ? NOTE.pad : 0);
  const top = item.y + (note ? NOTE.top : 0);
  wrap(ctx, item.text, item.w - (note ? NOTE.pad * 2 : 0)).forEach((line, i) => {
    ctx.fillText(line, left, top + (i + 0.5) * size * LINE_HEIGHT);
  });
  ctx.restore();
}

// How far right and down the items reach
export function extent(items) {
  let width = 0;
  let height = 0;
  const reach = (x, y) => {
    width = Math.max(width, x);
    height = Math.max(height, y);
  };
  for (const item of items) {
    if (item.type === "stroke" && !item.erase) {
      for (let i = 0; i < item.points.length; i += 2) {
        reach(item.points[i] + item.size / 2, item.points[i + 1] + item.size / 2);
      }
    } else if (item.type === "note") {
      reach(item.x + item.w, item.y + item.h);
    } else if (item.type === "text") {
      const lines = item.text
        .split("\n")
        .reduce((n, line) => n + Math.ceil((line.length * item.size * 0.55 || 1) / item.w), 0);
      reach(item.x + item.w, item.y + lines * item.size * LINE_HEIGHT);
    } else if (item.type === "image") {
      const image = getImage(item.src);
      if (image) reach(image.naturalWidth, image.naturalHeight);
    }
  }
  return { width, height };
}

// Draws the whole board at the given scale on a new white canvas
export function toCanvas(items, scale, minWidth = 0, minHeight = 0, onLoad) {
  const { width, height } = extent(items);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(Math.max(width + 24, minWidth) * scale));
  canvas.height = Math.max(1, Math.round(Math.max(height + 24, minHeight) * scale));
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);
  drawInk(ctx, items, onLoad);
  for (const item of items) if (item.type === "note" || item.type === "text") drawWords(ctx, item);
  // The eraser clears pixels, so the white paper goes in last, behind everything
  ctx.globalCompositeOperation = "destination-over";
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width / scale, canvas.height / scale);
  return canvas;
}

// ---- Saving, in this browser only ----
const OLD_KEY = "pathwayxSavedFiles";
const key = () => `boards:${localStorage.getItem("userId")}`;

function read(name) {
  try {
    const list = JSON.parse(localStorage.getItem(name));
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

// Newest first. Boards from the first version stay where they are until edited.
export function loadBoards() {
  const boards = read(key());
  const old = read(OLD_KEY)
    .map((file) => ({
      id: `old-${file.id}`,
      name: file.name === "pathwayx-whiteboard" ? "" : file.name,
      updatedAt: Number(file.id) || 0,
      items: [{ id: `image-${file.id}`, type: "image", src: file.dataURL }],
    }))
    .filter((board) => !boards.some(({ id }) => id === board.id));
  return [...boards, ...old].sort((a, b) => b.updatedAt - a.updatedAt);
}

// Throws when the browser has no room left
export function saveBoard(board) {
  const others = read(key()).filter(({ id }) => id !== board.id);
  localStorage.setItem(key(), JSON.stringify([...others, { ...board, updatedAt: Date.now() }]));
}

export function deleteBoard(id) {
  localStorage.setItem(key(), JSON.stringify(read(key()).filter((board) => board.id !== id)));
  if (id.startsWith("old-")) {
    const old = read(OLD_KEY).filter((file) => `old-${file.id}` !== id);
    localStorage.setItem(OLD_KEY, JSON.stringify(old));
  }
}
