import "./globals.css";
import React from "react";

export const metadata = {
  metadataBase: new URL("https://sangammundhe.site"),
  title: {
    default: "Sangam Mundhe | Full-Stack Software Developer",
    template: "%s | Sangam Mundhe",
  },
  description:
    "Portfolio and coding journey of Sangam Mundhe, a full-stack software developer building React, Next.js, Node.js, and real-world web applications.",
  keywords: [
    "Sangam Mundhe",
    "Software Developer",
    "Full-Stack Developer",
    "React Developer",
    "Next.js Developer",
    "Node.js",
    "Portfolio",
  ],
  authors: [{ name: "Sangam Mundhe", url: "https://sangammundhe.site" }],
  creator: "Sangam Mundhe",
  publisher: "Sangam Mundhe",
  category: "technology",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://sangammundhe.site",
    siteName: "Sangam Mundhe Portfolio",
    title: "Sangam Mundhe | Full-Stack Software Developer",
    description:
      "Explore projects, experience, technologies, and coding journey posts by Sangam Mundhe.",
    images: [
      {
        url: "/piccrop.png",
        width: 800,
        height: 800,
        alt: "Sangam Mundhe",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Sangam Mundhe | Full-Stack Software Developer",
    description:
      "Full-stack developer portfolio, projects, experience, and coding journey.",
    images: ["/piccrop.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

const layout = ({ children }) => {
  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Sangam Mundhe",
    url: "https://sangammundhe.site",
    image: "https://sangammundhe.site/piccrop.png",
    jobTitle: "Software Developer",
    sameAs: [
      "https://github.com/sangam5756",
      "https://www.linkedin.com/in/sangammundhe",
      "https://www.x.com/sangammundhe",
    ],
  };

  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
        />
        {children}
      </body>
    </html>
  );
};

export default layout;
