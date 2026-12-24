import React from "react";
import { Link } from "gatsby";

export default function HomepageIntro() {
  return (
    <section className="home-hero" aria-labelledby="home-heading">
      <div className="hero-grid">
        <div className="hero-copy">
          <h1 id="home-heading">Hi, I’m Ovi.</h1>
          <p>
            I’m an engineering leader and software architect. I write about building
            production SaaS systems, the trade-offs involved, and how working with AI
            is changing software engineering.
          </p>
        </div>
        <img className="hero-portrait" alt="Ovidiu Bute" src="/avatar.jpeg" width="120" height="120" />
      </div>
      <div className="hero-actions">
        <Link className="primary-link" to="/blog/">Read the blog <span aria-hidden="true">→</span></Link>
        <Link to="/about-me/">More about me</Link>
      </div>
    </section>
  );
}
