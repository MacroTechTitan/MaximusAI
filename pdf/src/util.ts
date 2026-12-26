export function $<T extends HTMLElement = HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`#${id} missing`);
  return el as T;
}

export const isPdfName = (name: string) => /\.pdf$/i.test(name);

/** The URL given as ?file=…, raw or percent-encoded; null if absent. */
export function readFileParam(href: string): string | null {
  const m = /[?&]file=(.+)$/.exec(href);
  if (!m) return null;
  const v = m[1];
  return /^(https?|file)%3A/i.test(v) ? decodeURIComponent(v) : v;
}
