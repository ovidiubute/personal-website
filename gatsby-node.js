// Allow unpublished posts to be read locally without changing draft status.
exports.createPages = async ({ graphql, actions }) => {
  if (process.env.NODE_ENV !== "development" || process.env.PREVIEW_DRAFTS !== "1") {
    return;
  }

  const result = await graphql(`
    {
      allMarkdownRemark(filter: { frontmatter: { draft: { eq: true }, template: { eq: "post" } } }) {
        nodes {
          frontmatter {
            slug
          }
        }
      }
    }
  `);

  if (result.errors) {
    throw result.errors;
  }

  for (const { frontmatter: { slug } } of result.data.allMarkdownRemark.nodes) {
    actions.createPage({
      path: slug,
      component: require.resolve("gatsby-theme-developer/src/templates/article-detail.js"),
      context: { slug },
    });
  }
};

// The theme's RSS serializer uses the site title for every item. Regenerate
// the feed after the theme's build hook, preserving its URL and item GUIDs.
exports.onPostBuild = async ({ graphql }) => {
  const RSS = require("rss");
  const { writeFile } = require("node:fs/promises");
  const result = await graphql(`
    {
      site {
        siteMetadata {
          title
          description
          siteUrl
          language
        }
      }
      allMarkdownRemark(
        filter: { frontmatter: { template: { eq: "post" }, draft: { ne: true } } }
        sort: { frontmatter: { date: DESC } }
      ) {
        nodes {
          html
          frontmatter {
            title
            description
            slug
            date
          }
        }
      }
    }
  `);
  if (result.errors) {
    throw new Error(result.errors.map(error => error.message).join("\n"));
  }

  const { siteMetadata } = result.data.site;
  const siteUrl = siteMetadata.siteUrl.replace(/\/$/, "");
  const feed = new RSS({
    title: `${siteMetadata.title} RSS Feed`,
    description: siteMetadata.description,
    site_url: siteUrl,
    feed_url: `${siteUrl}/rss.xml`,
    language: siteMetadata.language,
  });

  for (const { frontmatter, html } of result.data.allMarkdownRemark.nodes) {
    const url = siteUrl + frontmatter.slug;
    feed.item({
      title: frontmatter.title,
      description: frontmatter.description,
      date: frontmatter.date,
      url,
      guid: url,
      custom_elements: [{ "content:encoded": html }],
    });
  }

  await writeFile("public/rss.xml", feed.xml(), "utf8");
};
