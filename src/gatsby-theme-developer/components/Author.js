import React from "react";
import AuthorLinks from "gatsby-theme-developer/src/components/AuthorLinks";

export default function Author({ author }) {
  return (
    <section className="author">
      <img className="avatar" src={author.avatar} width={100} height={100} alt="" />
      <div className="author-content">
        <h2>{author.name}</h2>
        {author.bio && <p>{author.bio}</p>}
        <AuthorLinks author={author} />
      </div>
    </section>
  );
}
