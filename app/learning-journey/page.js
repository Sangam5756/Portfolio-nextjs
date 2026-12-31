import Link from "next/link";
import { format } from "date-fns";
import { fetchJourneyPosts } from "@/app/utils/posts";
import JourneySearch from "@/app/components/common/JourneySearch";
import JourneyPagination from "@/app/components/common/JourneyPagination";
import JourneyEmptyState from "@/app/components/common/JourneyEmptyState";
import JourneyStats from "@/app/components/learning/JourneyStats";

export const metadata = {
  title: "Coding Journey",
  description:
    "Explore Sangam Mundhe's coding journey, daily development logs, projects, topics, and technical lessons.",
  alternates: {
    canonical: "/learning-journey",
  },
  openGraph: {
    type: "website",
    title: "Coding Journey | Sangam Mundhe",
    description:
      "Daily coding logs covering backend, frontend, Next.js, authentication, DevFlow, DSA, and more.",
    url: "https://sangammundhe.site/learning-journey",
  },
};

const PAGE_SIZE = 9;

function calculateLongestStreak(posts) {
  const dates = [...new Set(posts.map((post) => post.date).filter(Boolean))].sort();
  let longest = 0;
  let current = 0;
  let previousTime = null;

  for (const date of dates) {
    const time = new Date(`${date}T00:00:00`).getTime();

    if (previousTime && time - previousTime === 86400000) {
      current += 1;
    } else {
      current = 1;
    }

    longest = Math.max(longest, current);
    previousTime = time;
  }

  return longest;
}

function getTopicCounts(posts) {
  const counts = new Map();

  for (const post of posts) {
    for (const topic of post.topics) {
      const key = topic.toLowerCase();
      const existing = counts.get(key);
      counts.set(key, {
        name: existing?.name || topic,
        count: (existing?.count || 0) + 1,
      });
    }
  }

  return [...counts.entries()]
    .map(([key, value]) => ({ key, ...value }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export default async function LearningJourneyPage({ searchParams }) {
  const logs = await fetchJourneyPosts({ includeCommitDates: true });
  const query = typeof searchParams?.query === "string" ? searchParams.query.trim() : "";
  const activeTopic = typeof searchParams?.topic === "string"
    ? searchParams.topic.trim()
    : "";
  const dateFrom = typeof searchParams?.dateFrom === "string"
    ? searchParams.dateFrom.trim()
    : "";
  const dateTo = typeof searchParams?.dateTo === "string"
    ? searchParams.dateTo.trim()
    : "";

  const requestedPage = Number.parseInt(searchParams?.page || "1", 10);
  const topicCounts = getTopicCounts(logs);
  const topicNames = topicCounts.map((topic) => topic.name);
  const filteredLogs = logs.filter((log) => {
    const normalizedQuery = query.toLowerCase();
    const matchesQuery = !normalizedQuery ||
      log.title.toLowerCase().includes(normalizedQuery) ||
      log.topics.some((topic) => topic.toLowerCase().includes(normalizedQuery));
    const matchesTopic = !activeTopic ||
      log.topics.some((topic) => topic.toLowerCase() === activeTopic.toLowerCase());
    const matchesDateFrom = !dateFrom || (log.date && log.date >= dateFrom);
    const matchesDateTo = !dateTo || (log.date && log.date <= dateTo);

    return matchesQuery && matchesTopic && matchesDateFrom && matchesDateTo;
  });

  const totalPages = Math.max(1, Math.ceil(filteredLogs.length / PAGE_SIZE));
  const page = Number.isFinite(requestedPage)
    ? Math.min(Math.max(requestedPage, 1), totalPages)
    : 1;
  const start = (page - 1) * PAGE_SIZE;
  const visibleLogs = filteredLogs.slice(start, start + PAGE_SIZE);
  const topTopics = topicCounts.slice(0, 4).map((topic) => topic.name);

  return (
    <div data-theme="light">
      <div className="text-neutral-300 antialiased selection:bg-cyan-300 selection:text-cyan-900">
        <div className="fixed top-0 h-full w-full -z-10">
          <div className="absolute top-0 z-[-2] h-screen w-screen bg-neutral-950 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.3),rgba(255,255,255,0))]"></div>
        </div>

        <div className="mx-auto w-full max-w-4xl px-4 pb-10 sm:px-6 lg:px-8">
          <header className="sticky top-0 z-40 -mx-4 mb-5 border-b border-zinc-800/80 bg-neutral-950/95 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
            <div className="flex items-start gap-2 lg:gap-3">
              <Link
                href="/"
                className="flex h-11 shrink-0 items-center text-xs text-blue-400 hover:underline sm:text-sm"
              >
                ← Home
              </Link>

              <div className="min-w-0 flex-1">
                <JourneySearch
                  query={query}
                  topic={activeTopic}
                  topics={topicNames}
                  dateFrom={dateFrom}
                  dateTo={dateTo}
                />
              </div>
            </div>
          </header>

          <div className="mb-6 text-center">
            {/* <h1 className="text-3xl font-bold text-white">Coding journey</h1> */}
          </div>

          <JourneyStats
            total={logs.length}
            longestStreak={calculateLongestStreak(logs)}
            topTopics={topTopics}
          />

          <div className="mb-4 flex items-center justify-between gap-4 text-xs text-zinc-500">
            <span>
              {filteredLogs.length} {filteredLogs.length === 1 ? "log" : "logs"}
              {query ? ` matching "${query}"` : ""}
              {activeTopic ? ` in ${activeTopic}` : ""}
              {dateFrom ? ` from ${dateFrom}` : ""}
              {dateTo ? ` to ${dateTo}` : ""}
            </span>
            {filteredLogs.length > 0 && (
              <span>
                Page {page} of {totalPages}
              </span>
            )}
          </div>

          {visibleLogs.length === 0 ? (
            <JourneyEmptyState hasFilters={Boolean(query || activeTopic || dateFrom || dateTo)} />
          ) : (
            <div className="max-h-[calc(100vh-10rem)] min-h-82 overflow-y-auto overscroll-contain pr-1 sm:max-h-[calc(100vh-10rem)]">
              <ul className="space-y-4">
                {visibleLogs.map((log, index) => {
                const previousLog = visibleLogs[index - 1];
                const monthKey = log.date?.slice(0, 7);
                const previousMonthKey = previousLog?.date?.slice(0, 7);
                const monthLabel = monthKey
                  ? new Date(`${monthKey}-01T00:00:00`).toLocaleDateString("en-GB", {
                      month: "long",
                      year: "numeric",
                    })
                  : "Other";
                const displayDate = log.date
                  ? format(new Date(`${log.date}T00:00:00`), "d MMM yyyy")
                  : "Unknown date";

                return (
                  <>
                    {monthKey !== previousMonthKey && (
                      <li key={`month-${monthKey}`} className="pb-1 pt-1 text-sm font-medium text-zinc-400">
                        {monthLabel}
                      </li>
                    )}
                    <li
                      key={log.name}
                      className="grid grid-cols-[64px_minmax(0,1fr)] items-start gap-4 rounded-md border border-zinc-800 bg-neutral-900 p-4 transition hover:border-zinc-700 hover:shadow-md"
                    >
                      <p className="pt-1 text-2xl font-semibold leading-none text-cyan-400">
                        {log.day > 0 ? log.day : "—"}
                      </p>

                      <div className="min-w-0">
                        <h2 className="truncate text-sm font-semibold text-white lg:text-base">
                          {log.title}
                        </h2>

                        {log.topics.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {log.topics.map((topic) => (
                              <Link
                                key={topic}
                                href={`/learning-journey?topic=${encodeURIComponent(topic)}${query ? `&query=${encodeURIComponent(query)}` : ""}${dateFrom ? `&dateFrom=${encodeURIComponent(dateFrom)}` : ""}${dateTo ? `&dateTo=${encodeURIComponent(dateTo)}` : ""}`}
                                className="rounded-full border border-zinc-700 px-2 py-0.5 text-xs text-zinc-300 transition hover:border-cyan-500 hover:text-cyan-300"
                              >
                                {topic}
                              </Link>
                            ))}
                          </div>
                        )}

                        <div className="mt-3 flex items-center justify-between gap-3 text-xs">
                          <Link
                            href={`/learning-journey/${log.slug}`}
                            className="text-green-400 hover:underline"
                          >
                            Read More →
                          </Link>
                          <div className="flex items-center gap-3 text-zinc-500">
                            <span>{displayDate}</span>
                            <Link
                              href={`https://github.com/Sangam5756/learning-journey/blob/main/blogs/${log.name}`}
                              className="text-blue-400 hover:underline"
                              target="_blank"
                              rel="noreferrer"
                            >
                              GitHub
                            </Link>
                          </div>
                        </div>
                      </div>
                    </li>
                  </>
                );
              })}
              </ul>
            </div>
          )}

          <JourneyPagination
            page={page}
            totalPages={totalPages}
            query={query}
            topic={activeTopic}
            dateFrom={dateFrom}
            dateTo={dateTo}
          />
        </div>
      </div>
    </div>
  );
}
