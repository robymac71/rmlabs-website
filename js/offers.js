(() => {
  const host = document.getElementById("offers-list");
  if (!host) return;

  const empty = document.getElementById("offers-empty");
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const parseDay = (iso) => {
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(y, m - 1, d);
  };

  const isActive = (offer) => {
    const start = parseDay(offer.startsAt);
    const end = parseDay(offer.endsAt);
    return today >= start && today <= end;
  };

  const formatIt = (iso) => {
    const d = parseDay(iso);
    return d.toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" });
  };

  const escapeHtml = (value) =>
    String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");

  const bindOfferSound = (video, soundBtn) => {
    if (!video || !soundBtn) return;
    const sync = () => {
      soundBtn.textContent = video.muted ? "Attiva audio" : "Disattiva audio";
      soundBtn.setAttribute("aria-pressed", video.muted ? "false" : "true");
    };
    video.muted = true;
    video.volume = 1;
    video.play().catch(() => {});
    sync();
    soundBtn.addEventListener("click", (event) => {
      event.preventDefault();
      video.muted = !video.muted;
      if (!video.muted) {
        video.volume = 1;
        video.play().catch(() => {});
      }
      sync();
    });
  };

  fetch("/assets/offers/offers.json?v=20261203")
    .then((r) => r.json())
    .then((data) => {
      const active = (data.offers || []).filter(isActive);
      host.innerHTML = "";
      if (!active.length) {
        if (empty) empty.hidden = false;
        return;
      }
      if (empty) empty.hidden = true;

      for (const offer of active) {
        const media = offer.media || {};
        const apple = offer.apple || {};
        const android = offer.android || {};
        const videoId = `offer-video-${escapeHtml(offer.id || Math.random().toString(36).slice(2))}`;
        const appleHref = apple.redeemUrl || apple.storeUrl || "";
        const appleCta =
          apple.cta ||
          `Scarica ${offer.app || "l’app"} in offerta`;
        const card = document.createElement("article");
        card.className = "offer-card";
        card.innerHTML = `
          <div class="offer-media">
            ${
              media.video
                ? `<video id="${videoId}" class="offer-video" poster="${escapeHtml(media.poster || "")}" autoplay loop playsinline preload="auto">
                     <source src="${escapeHtml(media.video)}" type="video/mp4">
                   </video>
                   <button type="button" class="hero-video-sound" data-offer-sound aria-pressed="false">Attiva audio</button>`
                : media.poster
                  ? `<img src="${escapeHtml(media.poster)}" alt="" width="1280" height="720" loading="lazy">`
                  : ""
            }
            <span class="offer-badge">${escapeHtml(offer.badge || "Offerta")}</span>
          </div>
          <div class="offer-body">
            <p class="offer-app"><a href="${escapeHtml(offer.appUrl || "#")}">${escapeHtml(offer.app || "")}</a></p>
            <h2>${escapeHtml(offer.title || "")}</h2>
            <p>${escapeHtml(offer.summary || "")}</p>
            <p class="offer-dates">Valida dal ${escapeHtml(formatIt(offer.startsAt))} al ${escapeHtml(formatIt(offer.endsAt))}</p>
            <div class="offer-actions">
              ${
                appleHref
                  ? `<a class="btn btn-primary" href="${escapeHtml(appleHref)}" target="_blank" rel="noopener noreferrer">${escapeHtml(appleCta)}</a>`
                  : ""
              }
              ${
                android.storeUrl
                  ? `<a class="btn btn-secondary" href="${escapeHtml(android.storeUrl)}" target="_blank" rel="noopener noreferrer">Apri su Google Play</a>`
                  : ""
              }
              ${
                offer.appUrl
                  ? `<a class="btn btn-secondary" href="${escapeHtml(offer.appUrl)}">Scheda app</a>`
                  : ""
              }
            </div>
            ${
              android.note
                ? `<p class="offer-note">${escapeHtml(android.note)}</p>`
                : ""
            }
          </div>
        `;
        host.appendChild(card);
        const video = card.querySelector(`#${CSS.escape(videoId)}`);
        const soundBtn = card.querySelector("[data-offer-sound]");
        bindOfferSound(video, soundBtn);
      }
    })
    .catch(() => {
      if (empty) {
        empty.hidden = false;
        empty.textContent = "Non riesco a caricare le offerte al momento. Riprova più tardi.";
      }
    });
})();
