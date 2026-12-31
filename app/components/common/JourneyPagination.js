import Link from "next/link";

function pageHref(page, query, topic, dateFrom, dateTo) {
  const params = new URLSearchParams();
  if (query) params.set("query", query);
  if (topic) params.set("topic", topic);
  if (dateFrom) params.set("dateFrom", dateFrom);
  if (dateTo) params.set("dateTo", dateTo);
  if (page > 1) params.set("page", String(page));

  const search = params.toString();
  return search ? `/learning-journey?${search}` : "/learning-journey";
}

export default function JourneyPagination({ page, totalPages, query = "", topic = "", dateFrom = "", dateTo = "" }) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <nav aria-label="Learning journey pagination" className="mt-6 flex items-center justify-center gap-2">
      <Link
        aria-disabled={page === 1}
        className={`h-9 rounded-md border px-3 py-2 text-sm transition ${
          page === 1
            ? "pointer-events-none border-zinc-800 text-zinc-600"
            : "border-zinc-700 text-zinc-300 hover:border-zinc-500 hover:text-white"
        }`}
        href={pageHref(page - 1, query, topic, dateFrom, dateTo)}
      >
        Previous
      </Link>

      <div className="flex gap-1">
        {pages.map((pageNumber) => (
          <Link
            key={pageNumber}
            aria-current={pageNumber === page ? "page" : undefined}
            href={pageHref(pageNumber, query, topic, dateFrom, dateTo)}
            className={`flex h-9 min-w-9 items-center justify-center rounded-md border px-2 text-sm transition ${
              pageNumber === page
                ? "border-cyan-500 bg-cyan-500/15 text-cyan-300"
                : "border-zinc-800 text-zinc-400 hover:border-zinc-600 hover:text-white"
            }`}
          >
            {pageNumber}
          </Link>
        ))}
      </div>

      <Link
        aria-disabled={page === totalPages}
        className={`h-9 rounded-md border px-3 py-2 text-sm transition ${
          page === totalPages
            ? "pointer-events-none border-zinc-800 text-zinc-600"
            : "border-zinc-700 text-zinc-300 hover:border-zinc-500 hover:text-white"
        }`}
        href={pageHref(page + 1, query, topic, dateFrom, dateTo)}
      >
        Next
      </Link>
    </nav>
  );
}
