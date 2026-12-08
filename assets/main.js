(() => {
  "use strict";

  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const TEXT = {
    fr: {
      title: "Mustapha Lotfi MAHI, développeur en stage d'avril à juillet 2027",
      description: "Étudiant en 2e année à Epitech Nancy. Je cherche un stage de 4 mois en développement logiciel, du 5 avril au 30 juillet 2027, à Metz, en Moselle Est ou au Luxembourg.",
      cv: "cv/MAHI_Mustapha_Lotfi_CV_Developpement.pdf",
    },
    en: {
      title: "Mustapha Lotfi MAHI, software development intern, April to July 2027",
      description: "Second-year student at Epitech Nancy, looking for a 4-month software development internship from 5 April to 30 July 2027 in Metz, eastern Moselle or Luxembourg.",
      cv: "cv/MAHI_Mustapha_Lotfi_Resume_Software_EN.pdf",
    },
  };

  /* Tableau des départs : largeur fixe de chaque colonne, en palettes */
  const WIDTHS = [8, 13, 8, 10];
  const WIDE_FROM = 2; // les colonnes Durée et Statut sont masquées sur petit écran
  const ALPHABET = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.";
  const rows = [...document.querySelectorAll(".board-row")];
  const timers = new Set();

  function buildRow(row) {
    row.textContent = "";
    row.cells = WIDTHS.map((width, col) => {
      const group = document.createElement("span");
      group.className = "board-col" + (col === 0 ? " date-col" : "") + (col >= WIDE_FROM ? " wide-only" : "");
      const cells = [];
      for (let i = 0; i < width; i++) {
        const cell = document.createElement("span");
        cell.className = "cell";
        cell.textContent = " ";
        group.append(cell);
        cells.push(cell);
      }
      row.append(group);
      return cells;
    });
  }

  function setChar(cell, ch) {
    cell.textContent = ch;
    cell.classList.remove("flip");
    void cell.offsetWidth; // relance l'animation de la palette
    cell.classList.add("flip");
  }

  function later(fn, ms) {
    const id = setTimeout(() => { timers.delete(id); fn(); }, ms);
    timers.add(id);
  }

  function showBoard(lang) {
    timers.forEach(clearTimeout);
    timers.clear();
    const animate = !reduceMotion.matches;
    rows.forEach((row, r) => {
      if (!row.cells) buildRow(row);
      const values = row.dataset[lang].split("|");
      let position = 0;
      row.cells.forEach((cells, col) => {
        const text = values[col].padEnd(WIDTHS[col]).slice(0, WIDTHS[col]);
        cells.forEach((cell, i) => {
          const target = text[i];
          position++;
          if (cell.textContent === target) return;
          if (!animate) { cell.textContent = target; return; }
          const flips = 3 + Math.floor(Math.random() * 6);
          const start = r * 140 + position * 16;
          for (let f = 0; f < flips; f++) {
            later(() => setChar(cell, ALPHABET[1 + Math.floor(Math.random() * (ALPHABET.length - 1))]), start + f * 60);
          }
          later(() => setChar(cell, target), start + flips * 60);
        });
      });
    });
  }

  /* Horloge du tableau, à l'heure de Metz */
  const clock = document.querySelector("[data-clock]");
  const timeFormat = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" });
  function tick() { if (clock) clock.textContent = timeFormat.format(new Date()); }
  tick();
  setInterval(tick, 15000);

  /* Langue */
  function setLang(lang, save) {
    const t = TEXT[lang];
    root.lang = lang;
    root.dataset.lang = lang;
    document.title = t.title;
    document.querySelector('meta[name="description"]').setAttribute("content", t.description);
    document.querySelectorAll("[data-set-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.setLang === lang)));
    document.querySelectorAll("[data-cv]").forEach((a) => a.setAttribute("href", t.cv));
    document.querySelectorAll("img[data-alt-en]").forEach((img) => {
      if (!img.dataset.altFr) img.dataset.altFr = img.alt;
      img.alt = lang === "en" ? img.dataset.altEn : img.dataset.altFr;
    });
    showBoard(lang);
    if (save) {
      try { localStorage.setItem("lang", lang); } catch (e) { /* stockage indisponible : la langue n'est pas retenue */ }
    }
  }

  function initialLang() {
    const fromUrl = new URLSearchParams(location.search).get("lang");
    if (fromUrl === "fr" || fromUrl === "en") return fromUrl;
    try {
      const saved = localStorage.getItem("lang");
      if (saved === "fr" || saved === "en") return saved;
    } catch (e) { /* ignore */ }
    const prefs = navigator.languages || [navigator.language || "fr"];
    return prefs.some((l) => /^fr\b/i.test(l)) ? "fr" : (/^en\b/i.test(prefs[0]) ? "en" : "fr");
  }

  document.querySelectorAll("[data-set-lang]").forEach((button) => {
    button.addEventListener("click", () => setLang(button.dataset.setLang, true));
  });

  setLang(initialLang(), false);
})();
