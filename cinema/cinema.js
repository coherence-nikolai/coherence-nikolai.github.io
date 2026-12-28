(() => {
  "use strict";
  const links = [...document.querySelectorAll("[data-film]")];
  const screen = document.getElementById("cin-screen");
  const frame = document.getElementById("cin-frame");
  const title = document.getElementById("cin-player-title");
  const close = document.getElementById("cin-close");
  const fallback = document.getElementById("cin-fallback");
  if (!screen || !frame || !title || !close || !fallback) return;

  let active = null;
  function closePlayer() {
    frame.replaceChildren();
    screen.hidden = true;
    active?.removeAttribute("aria-current");
    active?.focus();
    active = null;
  }

  for (const link of links) {
    link.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      const { film, act, title: name, playlist } = link.dataset;
      const section = link.closest(".cin-feature");
      const series = section?.querySelector("h2")?.textContent;
      if (!series || !/^[A-Za-z0-9_-]{11}$/.test(film)) return;
      if (playlist && !/^[A-Za-z0-9_-]+$/.test(playlist)) return;
      event.preventDefault();

      active?.removeAttribute("aria-current");
      active = link;
      link.setAttribute("aria-current", "true");
      const player = document.createElement("iframe");
      const url = new URL("https://www.youtube-nocookie.com/embed/" + film);
      url.searchParams.set("autoplay", "1");
      url.searchParams.set("playsinline", "1");
      if (playlist) url.searchParams.set("list", playlist);

      const detail = [act && "Act " + act, name].filter(Boolean).join(" · ");
      player.title = detail ? series + " — " + detail : series;
      player.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      player.allowFullscreen = true;
      player.referrerPolicy = "strict-origin-when-cross-origin";
      player.src = url.href;

      frame.replaceChildren();
      if (screen.parentElement !== section) section.appendChild(screen);
      title.textContent = player.title;
      fallback.href = link.href;
      frame.appendChild(player);
      screen.hidden = false;
      screen.scrollIntoView({block: "start", behavior: "instant"});
      close.focus({preventScroll: true});
    });
  }
  close.addEventListener("click", closePlayer);
  screen.addEventListener("keydown", event => {
    if (event.key === "Escape") closePlayer();
  });
})();
