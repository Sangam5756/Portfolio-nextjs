import matter from "gray-matter";
import { token } from "./constant";

const JOURNEY_REPOSITORY = "Sangam5756/learning-journey";
const JOURNEY_BRANCH = "main";
const JOURNEY_BLOGS_PATH = "blogs";

function formatFilenameDate(filename) {
  const dateMatch = filename.match(/^(\d{4}-\d{2}-\d{2})/);
  return dateMatch ? dateMatch[1] : "";
}

function normalizeDate(value, filename) {
  if (value) {
    const date = new Date(value);
    if (!Number.isNaN(date.getTime())) {
      return date.toISOString().slice(0, 10);
    }
  }

  return formatFilenameDate(filename);
}

function normalizeTopics(value) {
  if (!Array.isArray(value)) return [];

  return value
    .filter((topic) => typeof topic === "string")
    .map((topic) => topic.trim())
    .filter(Boolean);
}

function extractTitle(filename, content) {
  const heading = content.match(/^#\s+(.+)$/m);

  if (heading) {
    return heading[1]
      .replace(/^Day\s+\d+\s*[\u2013\u2014-]\s*/i, "")
      .trim();
  }

  return filename
    .replace(/\.md$/, "")
    .replace(/---/g, " — ")
    .replace(/-/g, " ");
}

export function parsePost(filename, raw) {
  const { data, content } = matter(raw);
  const slug = filename.replace(/\.md$/, "");
  const date = normalizeDate(data.date, slug);
  const day = Number(data.day) || 0;

  return {
    name: filename,
    slug,
    title: typeof data.title === "string" && data.title.trim()
      ? data.title.trim()
      : extractTitle(filename, content),
    date,
    day,
    topics: normalizeTopics(data.topics),
    content,
  };
}

function githubHeaders() {
  return token ? { Authorization: `token ${token}` } : {};
}

async function fetchLatestCommit(filename) {
  const url = `https://api.github.com/repos/${JOURNEY_REPOSITORY}/commits?path=${JOURNEY_BLOGS_PATH}/${encodeURIComponent(filename)}&per_page=1`;

  try {
    const res = await fetch(url, {
      headers: githubHeaders(),
      cache: "no-store",
    });

    if (!res.ok) return null;

    const commits = await res.json();
    return commits[0]?.commit?.committer?.date ?? null;
  } catch (error) {
    console.error(`Unable to fetch commit for ${filename}:`, error);
    return null;
  }
}

export async function fetchJourneyPosts({ includeCommitDates = false } = {}) {
  const directoryUrl = `https://api.github.com/repos/${JOURNEY_REPOSITORY}/contents/${JOURNEY_BLOGS_PATH}`;

  try {
    const res = await fetch(directoryUrl, {
      headers: githubHeaders(),
      cache: "no-store",
    });

    if (!res.ok) {
      console.error("GitHub API returned an unexpected directory response:", res.status);
      return [];
    }

    const files = await res.json();
    if (!Array.isArray(files)) {
      console.error("GitHub API returned unexpected journey data:", files);
      return [];
    }

    const markdownFiles = files.filter((file) =>
      file.name.endsWith(".md")
    );

    return await Promise.all(
      markdownFiles.map(async (file) => {
        const rawUrl = `https://raw.githubusercontent.com/${JOURNEY_REPOSITORY}/${JOURNEY_BRANCH}/${JOURNEY_BLOGS_PATH}/${encodeURIComponent(file.name)}`;

        try {
          const rawRes = await fetch(rawUrl, {
            headers: githubHeaders(),
            cache: "no-store",
          });

          if (!rawRes.ok) {
            return {
              ...parsePost(file.name, ""),
              commitDate: includeCommitDates
                ? await fetchLatestCommit(file.name)
                : null,
            };
          }

          const raw = await rawRes.text();
          const post = parsePost(file.name, raw);

          return {
            ...post,
            commitDate: includeCommitDates
              ? await fetchLatestCommit(file.name)
              : null,
          };
        } catch (error) {
          console.error(`Unable to parse journey post ${file.name}:`, error);
          return {
            ...parsePost(file.name, ""),
            commitDate: includeCommitDates
              ? await fetchLatestCommit(file.name)
              : null,
          };
        }
      })
    ).then((posts) =>
      posts.sort((a, b) => {
        const dateComparison = b.date.localeCompare(a.date);
        return dateComparison !== 0
          ? dateComparison
          : b.day - a.day;
      })
    );
  } catch (error) {
    console.error("Unable to fetch learning journey posts:", error);
    return [];
  }
}
