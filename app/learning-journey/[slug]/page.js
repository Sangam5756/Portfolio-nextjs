import ReadmeViewer from "@/app/components/ReadmeViewer";
import PostNavigation from "@/app/components/learning/PostNavigation";
import { fetchJourneyPosts } from "@/app/utils/posts";
import Link from "next/link";

export async function generateStaticParams() {
  const posts = await fetchJourneyPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

function plainTextDescription(content) {
  return content
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[#>*_`~-]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 160);
}

export async function generateMetadata({ params }) {
  const posts = await fetchJourneyPosts();
  const post = posts.find((item) => item.slug === params.slug);

  if (!post) {
    return {
      title: "Learning Journey Post Not Found",
      robots: { index: false, follow: false },
    };
  }

  const description = plainTextDescription(post.content) ||
    `Read Day ${post.day || ""} of Sangam Mundhe's coding journey`;

  return {
    title: post.title,
    description,
    keywords: post.topics,
    alternates: {
      canonical: `/learning-journey/${post.slug}`,
    },
    openGraph: {
      type: "article",
      title: post.title,
      description,
      url: `https://sangammundhe.site/learning-journey/${post.slug}`,
      publishedTime: post.date ? `${post.date}T00:00:00.000Z` : undefined,
      authors: ["Sangam Mundhe"],
      tags: post.topics,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description,
    },
  };
}

export default async function LogPage({ params }) {
  const { slug } = params;
  const posts = await fetchJourneyPosts();
  const post = posts.find((item) => item.slug === slug);

  if (!post) {
    return (
      <div className="min-h-screen bg-[#0b0a12] px-4 py-10 text-white">
        <p>Learning journey post not found.</p>
        <Link className="mt-4 inline-block text-green-400 hover:underline" href="/learning-journey">
          Back to Learning Journey
        </Link>
      </div>
    );
  }

  const currentIndex = posts.findIndex((item) => item.slug === slug);
  const hasComparableDays = post.day > 0;

  const previousPost = hasComparableDays
    ? [...posts]
        .filter((item) => item.day > 0 && item.day < post.day)
        .sort((a, b) => b.day - a.day)[0]
    : posts[currentIndex + 1];

  const nextPost = hasComparableDays
    ? [...posts]
        .filter((item) => item.day > 0 && item.day > post.day)
        .sort((a, b) => a.day - b.day)[0]
    : posts[currentIndex - 1];

  const raw = post.content;
  const formattedDate = post.date
    ? new Date(`${post.date}T00:00:00`).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "Unknown date";
  const title = post.title;
  const githubUrl = `https://github.com/Sangam5756/learning-journey/blob/main/blogs/${slug}.md`;
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: title,
    description: plainTextDescription(post.content),
    datePublished: post.date ? `${post.date}T00:00:00.000Z` : undefined,
    url: `https://sangammundhe.site/learning-journey/${slug}`,
    author: {
      "@type": "Person",
      name: "Sangam Mundhe",
      url: "https://sangammundhe.site",
    },
    keywords: post.topics.join(", "),
  };

  return (
    <div className="bg-[#0b0a12] min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="mb-6">
          <Link
            href="/learning-journey"
            className="inline-flex items-center text-sm text-white hover:underline"
          >
            ← Back to Learning Journey
          </Link>
        </div>

        <header className="mb-8">
          <h1 className="text-3xl font-bold text-white">{title}</h1>
          {post.topics.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {post.topics.map((topic) => (
                <span
                  key={topic}
                  className="rounded-full border border-zinc-700 px-2 py-1 text-xs text-zinc-300"
                >
                  {topic}
                </span>
              ))}
            </div>
          )}
          <div className="mt-3 flex justify-between">
            <p className="text-sm text-white mt-1">
              {post.day > 0 ? `Day ${post.day} · ` : ""}📅 {formattedDate}
            </p>
            <a
              title="sometimes readme update take time click to see in github"
              target="_blank"
              className="text-blue-500 text-sm lg:text-md"
              href={githubUrl}
            >
              View on Github ↗
            </a>
          </div>
        </header>

        <section className="markdown-body bg-white dark:bg-zinc-900 p-6 rounded-md shadow-md overflow-x-auto">
          <ReadmeViewer content={raw} />
        </section>

        <PostNavigation previousPost={previousPost} nextPost={nextPost} />
      </div>
    </div>
  );
}
