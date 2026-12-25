(function () {
  var dataEl = document.getElementById("skills-data");
  var panel = document.getElementById("node-detail");
  var svg = document.getElementById("stat-tree");
  if (!dataEl || !panel) return;

  var payload = {};
  try {
    payload = JSON.parse(dataEl.textContent);
  } catch (err) {
    panel.innerHTML = "<p>The skill notes could not be loaded.</p>";
    return;
  }

  var data = payload.nodes || payload;
  var tree = payload.tree || { innerId: "inner-self", branches: [] };

  var VIEW = 800;
  var CX = 400;
  var CY = 400;
  var INNER_R = 68;
  var BRANCH_R = 44;
  var SKILL_R = 36;
  var BRANCH_DIST = 172;
  var EDGE_PAD = 18;
  var MAX_FAN_DEG = 76;
  var MIN_SKILL_GAP = 14;
  var SVG_NS = "http://www.w3.org/2000/svg";

  var BRANCH_ANGLES = {
    mind: -90,
    phys: 150,
    soul: 30
  };

  var VIEW_PAD = 36;
  var NODE_FILL = {
    inner: "#191e30",
    skill: "#191e30",
    mind: "#182936",
    phys: "#2a221c",
    soul: "#271d35"
  };
  var NODE_STROKE = {
    inner: "#e6c27a",
    mind: "#58b7c6",
    phys: "#f0a36b",
    soul: "#b388eb"
  };
  var NODE_TEXT = "#f5f1e8";

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function degToRad(deg) {
    return (deg * Math.PI) / 180;
  }

  function polar(cx, cy, dist, deg) {
    var rad = degToRad(deg);
    return {
      x: cx + dist * Math.cos(rad),
      y: cy + dist * Math.sin(rad)
    };
  }

  function wrapLabel(name, maxChars) {
    var words = String(name || "").trim().split(/\s+/).filter(Boolean);
    if (!words.length) return [""];
    if (words.length === 1) return words;
    if (words.length === 2 && words.join(" ").length <= (maxChars || 16)) return words;

    var lines = [];
    var current = "";
    var limit = maxChars || 12;
    words.forEach(function (word) {
      var next = current ? current + " " + word : word;
      if (current && next.length > limit) {
        lines.push(current);
        current = word;
      } else {
        current = next;
      }
    });
    if (current) lines.push(current);
    if (lines.length > 3) {
      return [lines[0], lines.slice(1, -1).join(" "), lines[lines.length - 1]];
    }
    return lines;
  }

  function fanMetrics(count) {
    if (count <= 1) {
      return { dist: 138, spread: 0, radius: SKILL_R };
    }

    var radius = SKILL_R;
    var dist = 152;
    var maxSpread = degToRad(MAX_FAN_DEG);
    var minChord = 2 * radius + MIN_SKILL_GAP;
    var minDelta = 2 * Math.asin(Math.min(1, minChord / (2 * dist)));
    var spread = minDelta * (count - 1);

    if (spread > maxSpread) {
      var neededDelta = maxSpread / (count - 1);
      dist = minChord / (2 * Math.sin(neededDelta / 2));
      spread = maxSpread;
    }

    var maxDist = VIEW / 2 - EDGE_PAD - radius - 8 - BRANCH_DIST;
    if (dist > maxDist) dist = Math.max(118, maxDist);

    return { dist: dist, spread: spread, radius: radius };
  }

  function spoke(x1, y1, r1, x2, y2, r2) {
    var dx = x2 - x1;
    var dy = y2 - y1;
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len;
    var uy = dy / len;
    return {
      x1: x1 + ux * r1,
      y1: y1 + uy * r1,
      x2: x2 - ux * r2,
      y2: y2 - uy * r2
    };
  }

  function el(name, attrs) {
    var node = document.createElementNS(SVG_NS, name);
    Object.keys(attrs || {}).forEach(function (key) {
      node.setAttribute(key, attrs[key]);
    });
    return node;
  }

  function addLabel(group, lines, yBase, className) {
    var text = el("text", {
      x: "0",
      y: "0",
      class: className || "",
      fill: NODE_TEXT
    });
    var lineHeight = lines.length > 1 ? 15 : 0;
    var start = yBase - ((lines.length - 1) * lineHeight) / 2;
    lines.forEach(function (line, index) {
      var tspan = el("tspan", {
        x: "0",
        dy: index === 0 ? String(start) : String(lineHeight)
      });
      tspan.textContent = line;
      text.appendChild(tspan);
    });
    group.appendChild(text);
  }

  function makeNode(opts) {
    var groupClass = "tree-node tree-node-" + opts.kind;
    if (opts.branch) groupClass += " tree-node-" + opts.branch;
    var group = el("g", {
      class: groupClass,
      tabindex: "0",
      role: "button",
      "data-node": opts.id,
      "aria-label": opts.label,
      "aria-pressed": "false",
      transform: "translate(" + opts.x + " " + opts.y + ")"
    });
    group.appendChild(el("circle", {
      class: "node-ring",
      cx: "0",
      cy: "0",
      r: String(opts.r + 7)
    }));
    group.appendChild(el("circle", {
      class: "node-core",
      cx: "0",
      cy: "0",
      r: String(opts.r),
      fill: opts.fill,
      stroke: opts.stroke,
      "stroke-width": "2.2"
    }));
    addLabel(group, opts.lines, opts.kind === "skill" ? 4 : 5, "node-label node-label-" + opts.kind);
    return group;
  }

  function layoutTree() {
    var branches = (tree.branches || []).slice();
    var fallbackAngles = [-90, 150, 30];
    var placed = [];

    branches.forEach(function (branch, index) {
      var angle = BRANCH_ANGLES.hasOwnProperty(branch.id)
        ? BRANCH_ANGLES[branch.id]
        : fallbackAngles[index % fallbackAngles.length];
      var origin = polar(CX, CY, BRANCH_DIST, angle);
      var skills = branch.skills || [];
      var fan = fanMetrics(skills.length);
      var children = skills.map(function (skill, skillIndex) {
        var offset = 0;
        if (skills.length > 1) {
          offset = (skillIndex / (skills.length - 1) - 0.5) * (fan.spread * 180 / Math.PI);
        }
        var point = polar(origin.x, origin.y, fan.dist, angle + offset);
        return {
          id: skill.id,
          name: skill.name,
          x: point.x,
          y: point.y,
          r: fan.radius
        };
      });

      placed.push({
        id: branch.id,
        name: branch.name,
        color: branch.color,
        fill: NODE_FILL[branch.id] || NODE_FILL.skill,
        stroke: NODE_STROKE[branch.id] || NODE_STROKE.inner,
        angle: angle,
        x: origin.x,
        y: origin.y,
        r: BRANCH_R,
        skills: children
      });
    });

    return placed;
  }

  function collectNodes(branches) {
    var nodes = [{ x: CX, y: CY, r: INNER_R }];
    branches.forEach(function (branch) {
      nodes.push({ x: branch.x, y: branch.y, r: branch.r });
      branch.skills.forEach(function (skill) {
        nodes.push({ x: skill.x, y: skill.y, r: skill.r });
      });
    });
    return nodes;
  }

  function applyCenteredViewBox(nodes) {
    var minX = Infinity;
    var maxX = -Infinity;
    var minY = Infinity;
    var maxY = -Infinity;
    nodes.forEach(function (node) {
      minX = Math.min(minX, node.x - node.r);
      maxX = Math.max(maxX, node.x + node.r);
      minY = Math.min(minY, node.y - node.r);
      maxY = Math.max(maxY, node.y + node.r);
    });
    var viewX = minX - VIEW_PAD;
    var viewY = minY - VIEW_PAD;
    var viewW = (maxX - minX) + 2 * VIEW_PAD;
    var viewH = (maxY - minY) + 2 * VIEW_PAD;
    svg.setAttribute("viewBox", viewX + " " + viewY + " " + viewW + " " + viewH);
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
  }

  function renderTree() {
    if (!svg) return;
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    var title = el("title", { id: "tree-title" });
    title.textContent = "Dreadnaught Stat Tree";
    var desc = el("desc", { id: "tree-desc" });
    desc.textContent = "Interactive radial skill tree with Inner Self at the center and PHYS, MIND, and SOUL branches fanning outward.";
    svg.appendChild(title);
    svg.appendChild(desc);

    var branches = layoutTree();
    applyCenteredViewBox(collectNodes(branches));
    var edges = el("g", { class: "tree-edges", "aria-hidden": "true" });
    var nodes = el("g", { class: "tree-nodes" });

    branches.forEach(function (branch) {
      var innerSpoke = spoke(CX, CY, INNER_R, branch.x, branch.y, branch.r);
      edges.appendChild(el("line", {
        class: "tree-edge",
        x1: innerSpoke.x1,
        y1: innerSpoke.y1,
        x2: innerSpoke.x2,
        y2: innerSpoke.y2
      }));
      branch.skills.forEach(function (skill) {
        var skillSpoke = spoke(branch.x, branch.y, branch.r, skill.x, skill.y, skill.r);
        edges.appendChild(el("line", {
          class: "tree-edge",
          x1: skillSpoke.x1,
          y1: skillSpoke.y1,
          x2: skillSpoke.x2,
          y2: skillSpoke.y2
        }));
      });
    });

    var innerName = (data["inner-self"] && data["inner-self"].name) || "Inner Self";
    nodes.appendChild(makeNode({
      id: "inner-self",
      kind: "inner",
      label: innerName,
      x: CX,
      y: CY,
      r: INNER_R,
      fill: NODE_FILL.inner,
      stroke: NODE_STROKE.inner,
      lines: wrapLabel(innerName, 12)
    }));

    branches.forEach(function (branch) {
      nodes.appendChild(makeNode({
        id: branch.id,
        kind: "branch",
        label: branch.name,
        x: branch.x,
        y: branch.y,
        r: branch.r,
        fill: branch.fill,
        stroke: branch.stroke,
        branch: branch.id,
        lines: [branch.name]
      }));
      branch.skills.forEach(function (skill) {
        nodes.appendChild(makeNode({
          id: skill.id,
          kind: "skill",
          label: skill.name,
          x: skill.x,
          y: skill.y,
          r: skill.r,
          fill: NODE_FILL.skill,
          stroke: branch.stroke,
          branch: branch.id,
          lines: wrapLabel(skill.name, 11)
        }));
      });
    });

    svg.appendChild(edges);
    svg.appendChild(nodes);
  }

  function render(id) {
    var node = data[id];
    if (!node) return;

    var html = "";
    html += '<p class="meta">' + escapeHtml(node.kicker || "Stat Tree") + "</p>";
    html += "<h2>" + escapeHtml(node.name) + "</h2>";

    if (node.summary) html += "<p>" + escapeHtml(node.summary) + "</p>";
    if (node.mission) html += "<p>" + escapeHtml(node.mission) + "</p>";
    if (node.mission2) html += "<p>" + escapeHtml(node.mission2) + "</p>";
    if (node.northStar) {
      html += "<p><strong>North star.</strong> " + escapeHtml(node.northStar) + "</p>";
    }
    if (node.milestones && node.milestones.length) {
      html += "<p><strong>Milestones</strong></p><ul>";
      node.milestones.forEach(function (item) {
        html += "<li>" + escapeHtml(item.date) + " — " + escapeHtml(item.label) + "</li>";
      });
      html += "</ul>";
    }
    if (typeof node.reps !== "undefined") {
      html += "<p><strong>Reps:</strong> " + escapeHtml(node.reps) + " " + escapeHtml(node.unit || "") + "</p>";
    }
    if (node.notes) html += "<p>" + escapeHtml(node.notes) + "</p>";
    if (node.sketchbook) {
      var book = node.sketchbook;
      html += '<div class="sketch-preview">';
      html += '<a class="sketch-preview-thumb" href="' + escapeHtml(book.href) + '">';
      html += '<img src="' + escapeHtml(book.latestImage) + '" alt="' + escapeHtml(book.latestAlt || "Latest drawing study") + '" width="' + escapeHtml(book.width || 1131) + '" height="' + escapeHtml(book.height || 1600) + '" loading="lazy">';
      html += "</a>";
      html += '<div class="sketch-preview-copy">';
      html += '<p class="meta">' + escapeHtml(book.countLabel || (book.count + " studies")) + "</p>";
      if (book.latestTitle) html += "<p>" + escapeHtml(book.latestTitle) + "</p>";
      html += '<a class="read-btn" href="' + escapeHtml(book.href) + '">Open Sketchbook →</a>';
      html += "</div></div>";
    }

    panel.innerHTML = html;

    document.querySelectorAll(".tree-node, .node-chip").forEach(function (el) {
      var active = el.getAttribute("data-node") === id;
      el.classList.toggle("is-active", active);
      if (el.classList.contains("tree-node")) {
        el.setAttribute("aria-pressed", active ? "true" : "false");
      }
    });

    if (history.replaceState) {
      history.replaceState(null, "", "#" + id);
    }
  }

  function activate(el) {
    render(el.getAttribute("data-node"));
  }

  function bindControls() {
    document.querySelectorAll(".tree-node, .node-chip").forEach(function (el) {
      el.addEventListener("click", function () { activate(el); });
      el.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          activate(el);
        }
      });
    });
  }

  renderTree();
  bindControls();

  var initial = (location.hash || "#inner-self").replace("#", "");
  if (!data[initial]) initial = "inner-self";
  render(initial);
})();
