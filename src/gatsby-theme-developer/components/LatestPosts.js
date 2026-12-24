import React from "react";
import { Link } from "gatsby";

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export default function LatestPosts({ posts }) {
  if (!posts.length) return null;

  return (
    <section className="homepage-section latest-posts" aria-labelledby="latest-articles">
      <div className="latest-posts-heading">
        <h2 id="latest-articles">Latest articles</h2>
        <a className="feed-link" href="/rss.xml">RSS feed</a>
      </div>
      <div className="post-list">
        {posts.map(({ node }) => {
          const { slug, title, date, description } = node.frontmatter;
          return (
            <article key={slug} className="post-item">
              <Link to={slug}>
                <time dateTime={date} className="post-date">{dateFormatter.format(new Date(date))}</time>
                <h3 className="post-title">{title}</h3>
                {description && <p className="post-description">{description}</p>}
              </Link>
            </article>
          );
        })}
      </div>
      <div className="view-all">
        <Link to="/blog/">View all articles <span aria-hidden="true">→</span></Link>
      </div>
    </section>
  );
}
