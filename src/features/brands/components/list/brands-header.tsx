"use client";

import { SearchField } from "@/components/ui";
import { AccountHeader } from "@/features/shell";
import type { BRANDS_COPY } from "../../copy";

type Copy = (typeof BRANDS_COPY)["en"];

/** The account header over the brands. Search sits in the list's toolbar, beside the sort (Stitch b1). */
// Takes the page's header props so the page stays one spread; search is BrandsSearch now.
export function BrandsHeader(props: { query: string; onQuery: (query: string) => void; c: Copy }) {
  void props;
  return <AccountHeader />;
}

/** Searching the brands by name, in the list's toolbar. */
export function BrandsSearch({ query, onQuery, c }: { query: string; onQuery: (query: string) => void; c: Copy }) {
  return <div className="w-full sm:w-56"><SearchField fullWidth label={c.search} placeholder={c.searchPlaceholder} value={query} onChange={event => onQuery(event.target.value)} /></div>;
}
