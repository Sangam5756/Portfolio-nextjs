import Link from "next/link";

export default function JourneyEmptyState({ hasFilters }) {
  return (
    <div className="rounded-md border border-dashed border-zinc-700 bg-neutral-900/60 px-6 py-12 text-center">
      <p className="text-base font-semibold text-white">No learning logs found</p>
      <p className="mt-2 text-sm text-zinc-400">
        {hasFilters
          ? "Try a different search or remove the selected topic."
          : "There are no Markdown posts in the learning journey repository."}
      </p>
      {hasFilters && (
        <Link
          href="/learning-journey"
          className="mt-5 inline-flex h-10 items-center rounded-md border border-zinc-700 px-4 text-sm text-zinc-300 hover:border-zinc-500 hover:text-white"
        >
          Show all logs
        </Link>
      )}
    </div>
  );
}
