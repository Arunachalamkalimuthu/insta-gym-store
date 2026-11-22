import type { Block } from "@/lib/content";

export function bodyToText(blocks: Block[]): string {
  return blocks
    .map((b) => {
      switch (b.type) {
        case "heading":
          return `## ${b.text}`;
        case "paragraph":
          return b.text;
        case "list":
          return b.items.map((i) => `- ${i}`).join("\n");
        case "tip":
          return `> ${b.text}`;
        case "productCallout":
          return `[[product:${b.productId}]]`;
      }
    })
    .join("\n\n");
}

export function textToBody(text: string): Block[] {
  const out: Block[] = [];
  for (const chunk of text.split(/\n\s*\n/)) {
    const lines = chunk.split("\n").map((l) => l.trim()).filter(Boolean);
    if (!lines.length) continue;
    const product = lines.length === 1 ? lines[0].match(/^\[\[product:([a-z0-9-]+)\]\]$/i) : null;
    if (product) out.push({ type: "productCallout", productId: product[1] });
    else if (lines.length === 1 && lines[0].startsWith("## ")) out.push({ type: "heading", text: lines[0].slice(3).trim() });
    else if (lines.every((l) => /^[-*] /.test(l))) out.push({ type: "list", items: lines.map((l) => l.slice(2).trim()) });
    else if (lines.every((l) => l.startsWith(">"))) out.push({ type: "tip", text: lines.map((l) => l.replace(/^>\s?/, "")).join(" ") });
    else out.push({ type: "paragraph", text: lines.join(" ") });
  }
  return out;
}

/** Rough reading time at 220 words per minute. */
export const readMinutes = (blocks: Block[]) => {
  const words = blocks.reduce((n, b) => {
    const t = b.type === "list" ? b.items.join(" ") : b.type === "productCallout" ? "" : b.text;
    return n + t.split(/\s+/).filter(Boolean).length;
  }, 0);
  return Math.max(1, Math.round(words / 220));
};

