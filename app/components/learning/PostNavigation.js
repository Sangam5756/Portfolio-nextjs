import Link from "next/link";

export default function PostNavigation({ previousPost, nextPost }) {
  if (!previousPost && !nextPost) return null;

  return (
    <nav
      aria-label="Learning journey post navigation"
      className="mt-8 grid grid-cols-1 gap-3 border-t border-zinc-800 pt-6 sm:grid-cols-2"
    >
      {previousPost ? (
        <Link
          href={`/learning-journey/${previousPost.slug}`}
          className="group rounded-md border border-zinc-800 bg-neutral-900 p-4 transition hover:border-zinc-600"
        >
          <span className="block text-xs text-zinc-500">← Previous</span>
          <span className="mt-1 block text-sm font-medium text-zinc-200 group-hover:text-white">
            {previousPost.day > 0 ? `Day ${previousPost.day} · ` : ""}{previousPost.title}
          </span>
        </Link>
      ) : (
        <div />
      )}

      {nextPost ? (
        <Link
          href={`/learning-journey/${nextPost.slug}`}
          className="group rounded-md border border-zinc-800 bg-neutral-900 p-4 text-left transition hover:border-zinc-600 sm:text-right"
        >
          <span className="block text-xs text-zinc-500">Next →</span>
          <span className="mt-1 block text-sm font-medium text-zinc-200 group-hover:text-white">
            {nextPost.day > 0 ? `Day ${nextPost.day} · ` : ""}{nextPost.title}
          </span>
        </Link>
      ) : (
        <div />
      )}
    </nav>
  );
}
