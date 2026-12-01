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

  fetch("/assets/offers/offers.json?v=20261201")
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
        const card = document.createElement("article");
        card.className = "offer-card";
        card.innerHTML = `
          <div class="offer-media">
            ${
              media.video
                ? `<video class="offer-video" poster="${escapeHtml(media.poster || "")}" autoplay muted loop playsinline>
                     <source src="${escapeHtml(media.video)}" type="video/mp4">
                   </video>`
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
                apple.redeemUrl
                  ? `<a class="btn btn-primary" href="${escapeHtml(apple.redeemUrl)}" target="_blank" rel="noopener noreferrer">Riscatta su iPhone${apple.code ? ` · ${escapeHtml(apple.code)}` : ""}</a>`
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
      }
    })
    .catch(() => {
      if (empty) {
        empty.hidden = false;
        empty.textContent = "Non riesco a caricare le offerte al momento. Riprova più tardi.";
      }
    });
})();
