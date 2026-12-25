(function () {
  var dialog = document.getElementById("sketch-lightbox");
  var image = document.getElementById("sketch-lightbox-image");
  var caption = document.getElementById("sketch-lightbox-caption");
  if (!dialog || !image || !caption) return;

  function openLightbox(trigger) {
    var src = trigger.getAttribute("data-full");
    var alt = trigger.getAttribute("data-alt") || "";
    var text = trigger.getAttribute("data-caption") || alt;
    if (!src) return;
    image.src = src;
    image.alt = alt;
    caption.textContent = text;
    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
  }

  function closeLightbox() {
    if (typeof dialog.close === "function") {
      dialog.close();
    } else {
      dialog.removeAttribute("open");
    }
    image.removeAttribute("src");
  }

  document.querySelectorAll(".sketch-open").forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      openLightbox(trigger);
    });
  });

  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) closeLightbox();
  });

  dialog.addEventListener("close", function () {
    image.removeAttribute("src");
  });
})();
