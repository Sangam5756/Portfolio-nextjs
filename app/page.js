import HomePage from "./components/HomePage";

export const metadata = {
  title: "Sangam Mundhe | Full-Stack Software Developer",
  description:
    "Portfolio of Sangam Mundhe, a full-stack software developer skilled in React, Next.js, Node.js, databases, AWS, and real-world web applications.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "profile",
    title: "Sangam Mundhe | Full-Stack Software Developer",
    description:
      "Explore projects, experience, technologies, and the coding journey of Sangam Mundhe.",
    url: "https://sangammundhe.site",
  },
};

export default function Home() {
  return <HomePage />;
}
