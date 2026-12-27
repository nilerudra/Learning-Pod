const TOP = 20;
const BOTTOM = 277;
const LEFT = 20;
const WIDTH = 170;

// blocks: [{ text, size, bold, indent }], printed one under the other
export async function savePdf(fileName, blocks) {
  // Loaded only when someone downloads, because it is a large library
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  let y = TOP;

  for (const { text, size = 11, bold, indent = 0 } of blocks) {
    const lineHeight = size * 0.5;
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(size);
    if (bold) y += 3;
    for (const line of doc.splitTextToSize(text, WIDTH - indent)) {
      if (y > BOTTOM) {
        doc.addPage();
        y = TOP;
      }
      doc.text(line, LEFT + indent, y);
      y += lineHeight;
    }
    y += 2;
  }

  doc.save(`${fileName.toLowerCase().replace(/[\\/:*?"<>|\s]+/g, "-")}.pdf`);
}

export function markdownBlocks(markdown) {
  const blocks = [];
  let inCode = false;
  for (const line of markdown.split("\n")) {
    if (line.trim().startsWith("```")) {
      inCode = !inCode;
    } else if (inCode) {
      if (line.trim()) blocks.push({ text: line, size: 10, indent: 5 });
    } else if (line.trim()) {
      const text = line.replace(/\*\*|`/g, "");
      const [, space, item] = text.match(/^(\s*)[-*] (.*)$/) ?? [];
      if (/^#+ /.test(text)) blocks.push({ text: text.replace(/^#+ /, ""), size: 13, bold: true });
      else if (item) blocks.push({ text: `• ${item}`, indent: space.length > 1 ? 10 : 5 });
      else blocks.push({ text });
    }
  }
  return blocks;
}
