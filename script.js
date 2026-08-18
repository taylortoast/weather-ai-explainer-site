(() => {
  const pages = ["index.html", "source-pdfs.html", "distiller.html", "servers.html"];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let arrivalDirection = null;
  try {
    arrivalDirection = sessionStorage.getItem("page-transition-direction");
    sessionStorage.removeItem("page-transition-direction");
  } catch {
    // Storage may be unavailable when the files are opened directly.
  }

  if (arrivalDirection && !reduceMotion) {
    document.documentElement.dataset.transitionDirection = arrivalDirection;
  }

  const startArrival = () => {
    if (!arrivalDirection || reduceMotion) return;

    document.body.classList.add(`is-entering-${arrivalDirection}`);
    delete document.documentElement.dataset.transitionDirection;
    document.body.addEventListener("animationend", () => {
      document.body.classList.remove(`is-entering-${arrivalDirection}`);
    }, { once: true });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startArrival, { once: true });
  } else {
    startArrival();
  }

  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    if (!link || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
        link.target === "_blank" || link.hasAttribute("download")) return;

    const destination = new URL(link.href, window.location.href);
    const destinationPage = destination.pathname.split("/").pop() || "index.html";
    const currentPage = window.location.pathname.split("/").pop() || "index.html";

    if (destination.origin !== window.location.origin ||
        !pages.includes(destinationPage) || destinationPage === currentPage) return;

    event.preventDefault();
    if (document.body.classList.contains("is-leaving-forward") ||
        document.body.classList.contains("is-leaving-back")) return;

    let direction;
    if (link.matches(".switch-arrow:first-child")) direction = "back";
    else if (link.matches(".switch-arrow:last-child")) direction = "forward";
    else direction = pages.indexOf(destinationPage) > pages.indexOf(currentPage) ? "forward" : "back";

    if (reduceMotion) {
      window.location.href = destination.href;
      return;
    }

    try {
      sessionStorage.setItem("page-transition-direction", direction);
    } catch {
      // The exit animation still works without storage.
    }

    document.body.classList.add(`is-leaving-${direction}`);
    window.setTimeout(() => {
      window.location.href = destination.href;
    }, 360);
  });
})();
