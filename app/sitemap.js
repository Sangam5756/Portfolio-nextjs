import { fetchJourneyPosts } from "./utils/posts";

export default async function sitemap() {
  const posts = await fetchJourneyPosts();

  const journeyEntries = posts.map((post) => ({
    url: `https://sangammundhe.site/learning-journey/${post.slug}`,
    lastModified: post.date ? new Date(`${post.date}T00:00:00`) : undefined,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  return [
    {
      url: "https://sangammundhe.site",
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: "https://sangammundhe.site/learning-journey",
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    ...journeyEntries,
  ];
}
