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
    <svg class="mini-tree" viewBox="-16 -21 248 230" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <defs>
        <radialGradient id="mini-tree-inner-glow" gradientUnits="userSpaceOnUse" cx="110" cy="110" r="64">
          <stop offset="0%" stop-color="#f4e6c8" stop-opacity="0.16"></stop>
          <stop offset="100%" stop-color="#f4e6c8" stop-opacity="0"></stop>
        </radialGradient>
      </defs>
      <circle class="mini-glow" cx="110" cy="110" r="64" fill="url(#mini-tree-inner-glow)"></circle>
      <line class="mini-edge" x1="110" y1="88" x2="110" y2="67"></line>
      <line class="mini-edge" x1="92" y1="120" x2="73" y2="131"></line>
      <line class="mini-edge" x1="128" y1="120" x2="147" y2="131"></line>
      <line class="mini-edge" x1="104" y1="38" x2="99" y2="30"></line>
      <line class="mini-edge" x1="116" y1="38" x2="121" y2="30"></line>
      <line class="mini-edge" x1="50" y1="148" x2="45" y2="158"></line>
      <line class="mini-edge" x1="45" y1="140" x2="36" y2="141"></line>
      <line class="mini-edge" x1="172" y1="146" x2="181" y2="151"></line>
      <circle class="mini-skill mini-skill-mind" cx="96" cy="23" r="8" fill="#191e30" stroke="#58b7c6"></circle>
      <circle class="mini-skill mini-skill-mind" cx="124" cy="23" r="8" fill="#191e30" stroke="#58b7c6"></circle>
      <circle class="mini-skill mini-skill-phys" cx="41" cy="165" r="8" fill="#191e30" stroke="#f0a36b"></circle>
      <circle class="mini-skill mini-skill-phys" cx="28" cy="142" r="8" fill="#191e30" stroke="#f0a36b"></circle>
      <circle class="mini-skill mini-skill-soul" cx="188" cy="155" r="8" fill="#191e30" stroke="#b388eb"></circle>
      <circle class="mini-mind" cx="110" cy="52" r="15" fill="#182936" stroke="#58b7c6"></circle>
      <circle class="mini-phys" cx="60" cy="139" r="15" fill="#2a221c" stroke="#f0a36b"></circle>
      <circle class="mini-soul" cx="160" cy="139" r="15" fill="#271d35" stroke="#b388eb"></circle>
      <circle class="mini-inner" cx="110" cy="110" r="22" fill="#191e30" stroke="#e6c27a"></circle>
      <text x="110" y="107" font-size="8" fill="#f5f1e8">Inner</text>
      <text x="110" y="117" font-size="8" fill="#f5f1e8">Self</text>
      <text x="110" y="55" font-size="8" fill="#f5f1e8">MIND</text>
      <text x="60" y="142" font-size="8" fill="#f5f1e8">PHYS</text>
      <text x="160" y="142" font-size="8" fill="#f5f1e8">SOUL</text>
    </svg>
  </a>
</section>
