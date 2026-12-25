---
layout: default
title: Home
---

<section class="hero-card">
  <h1>Welcome to the workshop</h1>
  <p class="lede">{{ site.data.status.welcome }}</p>
  <p style="margin: 16px 0 0;">
    <a class="btn" href="{{ '/tree/#inner-self' | relative_url }}">Read the Inner Self mission →</a>
  </p>
</section>

<section class="section">
  <h2>Latest Devlog entries</h2>
  <div class="entry-list">
    {% for post in site.posts limit: 5 %}
      <a class="entry-card" href="{{ post.url | relative_url }}">
        <div>
          <h3>{{ post.title }}</h3>
          <div class="meta">{{ post.date | date: "%B %d, %Y" }}</div>
          <p class="excerpt">{{ post.excerpt | strip_html | truncatewords: 28 }}</p>
        </div>
        <span class="read-btn">Read →</span>
      </a>
    {% endfor %}
  </div>
  <p style="margin-top: 16px;"><a href="{{ '/devlog/' | relative_url }}">Open the full Devlog →</a></p>
</section>

<section class="section">
  <h2>Doorway into the Stat Tree</h2>
  <a class="door-card" href="{{ '/tree/' | relative_url }}">
    <div>
      <div class="door-kicker">Inner Self · PHYS · MIND · SOUL</div>
      <h3 style="margin: 8px 0; font-family: Fraunces, Georgia, serif; color: #fff6e4;">See the living skill tree</h3>
      <p class="lede">Tap a node to read the mission, the craft reps, and the notes. Weekly updates live in one YAML file, not a pile of fake dates.</p>
      <p style="margin: 16px 0 0;"><span class="read-btn">Enter the tree →</span></p>
    </div>
    <div class="mini-tree" aria-hidden="true">
      <span class="p">PHYS</span>
      <span class="m">MIND</span>
      <span class="s">SOUL</span>
      <span class="c">Inner Self</span>
    </div>
  </a>
</section>
