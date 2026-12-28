document.addEventListener("DOMContentLoaded", () => {
  if (typeof GLightbox === "undefined") return;
  if (!document.querySelector(".glightbox")) return;

  GLightbox({
    selector: ".glightbox",
    touchNavigation: true,
    loop: true,
    preload: false,
    zoomable: false,
    closeOnOutsideClick: true,
    keyboardNavigation: true,
    openEffect: "fade",
    closeEffect: "fade",
  });
});
