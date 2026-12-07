"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type MouseEvent,
} from "react";
import type { LinkItem } from "@/lib/thinking-space";
import { countTags, type Tag } from "@/lib/thinking-space-tags";

// The chosen tag lives in the address as "/thinking-space/links#ai". A filtered list is the same
// page showing fewer links, so choosing a tag keeps the search text and loads nothing.
function subscribeToHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}
const getHash = () => window.location.hash.slice(1);
const serverHash = () => "";

// "All" takes the tag out of the address. Changing the address this way is not announced, so the list is told here.
function showAll(event: MouseEvent) {
  if (event.metaKey || event.ctrlKey || event.shiftKey) return;
  event.preventDefault();
  if (!window.location.hash) return;
  window.history.pushState(null, "", window.location.pathname);
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}

// The word at the right end of the search field. It opens a card of tags and becomes the chosen tag.
// The card closes on a choice, on a click outside it, and on Escape.
function TagMenu({ filters, active }: { filters: Tag[]; active?: Tag }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      root.current?.querySelector("button")?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  // The button is sized like the search field, so the words of both sit on one line. On a small screen
  // the field's text is larger, so the button's line grows with it and its smaller words sit 1px lower.
  return (
    <span ref={root} className="shrink-0">
      <button
        type="button"
        className="flex cursor-pointer items-center gap-[6px] pt-[8px] pb-[12px] text-[13px] leading-[21px] max-[600px]:pt-[9px] max-[600px]:pb-[11px] max-[600px]:leading-[24px] text-(--fg-2) transition-colors duration-150 hover:text-(--fg) focus-visible:outline-2 focus-visible:outline-offset-[5px] focus-visible:outline-(--fg) aria-expanded:text-(--fg)"
        aria-expanded={open}
        aria-label="Filter by tag"
        onClick={() => setOpen(!open)}
      >
        <span className={active && "text-(--fg)"}>
          {active?.name ?? "Filter"}
        </span>
        <svg
          aria-hidden="true"
          width="9"
          height="9"
          viewBox="0 0 10 10"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M2 3.75 5 6.75 8 3.75" />
        </svg>
      </button>
      {open && (
        <nav
          aria-label="Filter links by tag"
          className="absolute top-full right-0 z-20 mt-[8px] min-w-[186px] rounded-[12px] border border-[#eee] bg-(--bg) px-[18px] py-[10px] shadow-[0_8px_30px_rgb(0_0_0/6%)]"
          onClick={() => setOpen(false)}
        >
          {filters.map((filter) => (
            <a
              key={filter.slug}
              href={filter.slug ? `#${filter.slug}` : "/thinking-space/links"}
              onClick={filter.slug ? undefined : showAll}
              aria-current={
                filter.slug === (active?.slug ?? "") ? "true" : undefined
              }
              className="flex justify-between gap-[28px] py-[5px] text-[13px] leading-[1.45] text-(--fg-2) transition-colors duration-150 hover:text-(--fg) aria-[current=true]:text-(--fg)"
            >
              {filter.name}
              <span className="tabular-nums opacity-55">{filter.count}</span>
            </a>
          ))}
        </nav>
      )}
    </span>
  );
}

// Saved links under a search field, with a tag filter.
export default function Links({ links }: { links: LinkItem[] }) {
  const tag = useSyncExternalStore(subscribeToHash, getHash, serverHash);
  const [query, setQuery] = useState("");
  const tags = countTags(links);
  const active = tags.find((item) => item.slug === tag);
  const shown = links.filter(
    (link) =>
      (!active || link.tags.includes(active.name)) &&
      [link.title, new URL(link.href).hostname, ...link.tags]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase()),
  );

  // The search text is 16px on a small screen: iPhone Safari zooms the page when a field with smaller text is tapped.
  return (
    <section className="max-w-[680px]" aria-label="Saved links">
      <div className="relative mb-[15px] flex items-center gap-[14px] border-b border-[#eee] transition-colors duration-150 has-[input:focus]:border-(--fg-2)">
        <label className="sr-only" htmlFor="link-search">
          Search links
        </label>
        <input
          className="min-w-0 flex-1 rounded-none border-0 bg-transparent pt-[8px] pb-[12px] text-[14px] max-[600px]:text-[16px] outline-hidden placeholder:text-(--fg-2)"
          id="link-search"
          type="search"
          placeholder="Find a link…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        {tags.length > 0 && (
          <TagMenu
            filters={[{ name: "All", slug: "", count: links.length }, ...tags]}
            active={active}
          />
        )}
      </div>
      <div>
        {shown.map((link) => (
          <a
            key={link.href}
            className="flex items-center justify-between gap-[20px] border-b border-[#eee] py-[21px] transition-opacity duration-150 first:pt-[5px] hover:opacity-60"
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={[link.title, ...link.tags, "opens in a new tab"].join(
              " — ",
            )}
          >
            <span className="min-w-0">
              {link.tags.length > 0 && (
                <span className="mb-[7px] block text-[10.5px] tracking-[.09em] text-(--fg-2) uppercase">
                  {link.tags.join(" · ")}
                </span>
              )}
              <strong className="block text-[16px] leading-normal font-normal">
                {link.title}
              </strong>
            </span>
            <span aria-hidden="true">↗</span>
          </a>
        ))}
      </div>
      {!shown.length && (
        <p className="text-[15px] leading-[1.7] text-(--fg-2)">
          No matching links.
        </p>
      )}
    </section>
  );
}
