import { useState, useMemo } from "react";

export function usePagination<T>(items: T[], pageSize = 6) {
  const [page, setPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));

  // Reset to page 1 when items change (e.g. after a search/filter)
  const safeePage = Math.min(page, totalPages);

  const paged = useMemo(
    () => items.slice((safeePage - 1) * pageSize, safeePage * pageSize),
    [items, safeePage, pageSize]
  );

  function goTo(p: number) {
    setPage(Math.max(1, Math.min(p, totalPages)));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return { page: safeePage, totalPages, paged, goTo, setPage };
}
