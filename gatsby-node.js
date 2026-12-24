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
