import Link from "next/link";

function topicHref(topic, query) {
  const params = new URLSearchParams();
  if (topic) params.set("topic", topic);
  if (query) params.set("query", query);

  const search = params.toString();
  return search ? `/learning-journey?${search}` : "/learning-journey";
}

export default function TopicFilters({ topics, activeTopic = "", query = "" }) {
  if (topics.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2" aria-label="Filter by topic">
      <Link
        href={topicHref("", query)}
        className={`h-8 rounded-md border px-3 py-1.5 text-xs font-medium transition ${
          !activeTopic
            ? "border-cyan-500 bg-cyan-500/15 text-cyan-300"
            : "border-zinc-700 text-zinc-400 hover:border-zinc-500 hover:text-white"
        }`}
      >
        All topics
      </Link>
      {topics.map((topic) => (
        <Link
          key={topic}
          href={topicHref(topic, query)}
          className={`h-8 rounded-md border px-3 py-1.5 text-xs font-medium transition ${
            activeTopic.toLowerCase() === topic.toLowerCase()
              ? "border-cyan-500 bg-cyan-500/15 text-cyan-300"
              : "border-zinc-700 text-zinc-400 hover:border-zinc-500 hover:text-white"
          }`}
        >
          {topic}
        </Link>
      ))}
    </div>
  );
}
