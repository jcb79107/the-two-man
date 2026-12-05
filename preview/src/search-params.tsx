"use client";
import { useSearchParams } from "next/navigation";
import { createContext, Suspense, useContext, type ReactNode } from "react";

// In a static export, a component that calls useSearchParams makes every page
// it appears on prerender only its Suspense fallback. Read the query through
// this provider instead: the prerendered HTML is the page with no query (the
// default view), and the browser swaps in the real query once it loads.
type SearchParams = Pick<URLSearchParams, "get" | "has" | "toString">;
const Query = createContext<SearchParams>(new URLSearchParams());

function LiveQuery({ children }: { children: ReactNode }) {
  return <Query.Provider value={useSearchParams()}>{children}</Query.Provider>;
}

export function QueryProvider({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={children}>
      <LiveQuery>{children}</LiveQuery>
    </Suspense>
  );
}

export const useQuery = () => useContext(Query);
