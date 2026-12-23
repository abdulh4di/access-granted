"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Body text that should never end on a line holding a single word.
// Headings are left alone: their line breaks are set by design (balance).
const SELECTOR = "p, li, blockquote, figcaption, dd";
const NBSP = "\u00a0";

/**
 * Joins the last two words of each paragraph and list item with a
 * non-breaking space, so the last line always holds at least two words.
 * `text-wrap: pretty` (globals.css) asks the browser for the same, but
 * browsers treat it as a hint; this makes it certain. Runs on every page and
 * again when content is added (e.g. a component rendering after load).
 */
function fix(el: Element) {
  const words = el.textContent?.trim().split(/\s+/) ?? [];
  if (words.length < 3) return; // two words can't leave one alone

  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  let n: Node | null;
  while ((n = walker.nextNode())) nodes.push(n as Text);

  // Walk back from the end: skip trailing spaces, pass the last word, then
  // swap the space before it.
  let seenWord = false;
  for (let i = nodes.length - 1; i >= 0; i--) {
    const text = nodes[i].data;
    for (let j = text.length - 1; j >= 0; j--) {
      const ch = text[j];
      if (ch === NBSP) {
        if (seenWord) return; // already joined
        continue;
      }
      if (/\s/.test(ch)) {
        if (!seenWord) continue; // trailing whitespace
        if (ch === " ") {
          nodes[i].data = text.slice(0, j) + NBSP + text.slice(j + 1);
        }
        return;
      }
      seenWord = true;
    }
  }
}

function fixAll(root: ParentNode = document.body) {
  root.querySelectorAll(SELECTOR).forEach(fix);
}

export default function NoOrphans() {
  const pathname = usePathname();

  useEffect(() => {
    fixAll();
    let frame = 0;
    const observer = new MutationObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => fixAll());
    });
    observer.observe(document.body, { childList: true, subtree: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [pathname]);

  return null;
}
