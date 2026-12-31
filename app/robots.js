export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/"],
    },
    sitemap: "https://sangammundhe.site/sitemap.xml",
    host: "https://sangammundhe.site",
  };
}
