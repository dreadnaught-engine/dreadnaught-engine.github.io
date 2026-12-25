(function () {
  var dataEl = document.getElementById("skills-data");
  var panel = document.getElementById("node-detail");
  if (!dataEl || !panel) return;

  var data = {};
  try {
    data = JSON.parse(dataEl.textContent);
  } catch (err) {
    panel.innerHTML = "<p>The skill notes could not be loaded.</p>";
    return;
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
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

    panel.innerHTML = html;

    document.querySelectorAll(".tree-node, .node-chip").forEach(function (el) {
      el.classList.toggle("is-active", el.getAttribute("data-node") === id);
    });

    if (history.replaceState) {
      history.replaceState(null, "", "#" + id);
    }
  }

  function activate(el) {
    render(el.getAttribute("data-node"));
  }

  document.querySelectorAll(".tree-node, .node-chip").forEach(function (el) {
    el.addEventListener("click", function () { activate(el); });
    el.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        activate(el);
      }
    });
    if (el.classList.contains("tree-node")) {
      el.addEventListener("focus", function () { activate(el); });
    }
  });

  var initial = (location.hash || "#inner-self").replace("#", "");
  if (!data[initial]) initial = "inner-self";
  render(initial);
})();
