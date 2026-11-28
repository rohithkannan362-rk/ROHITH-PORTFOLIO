"use client";

export type GoOptions = {
  /** element whose image should grow into the next page's hero (shared-element transition) */
  from?: HTMLElement | null;
  image?: string;
  /** section id to scroll to after arriving on the home page */
  hash?: string;
};

type Handler = (href: string, opts?: GoOptions) => void;

let handler: Handler | null = null;
export const registerTransition = (h: Handler | null) => {
  handler = h;
};

/** Navigate with the site's page transition. Falls back to a normal navigation. */
export function go(href: string, opts?: GoOptions) {
  if (handler) handler(href, opts);
  else window.location.href = href;
}
