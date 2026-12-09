(() => {
  "use strict";

  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const TEXT = {
    fr: {
      title: "Mustapha Lotfi MAHI, stage en cybersécurité d'avril à juillet 2027",
      description: "Étudiant en 2e année à Epitech Nancy, spécialisation cybersécurité. Je cherche un stage de 4 mois en pentest ou en SOC, ou en développement logiciel et web, du 5 avril au 30 juillet 2027, au Luxembourg ou en Moselle.",
      cv: "cv/MAHI_Mustapha_Lotfi_CV_Cybersecurite.pdf",
    },
    en: {
      title: "Mustapha Lotfi MAHI, cybersecurity intern, April to July 2027",
      description: "Second-year student at Epitech Nancy on the security track, looking for a 4-month pentest or SOC internship, or software and web development, from 5 April to 30 July 2027 in Luxembourg or Moselle, France.",
      // Pas de CV cybersécurité en anglais : on propose le CV développement anglais, annoncé comme tel.
      cv: "cv/MAHI_Mustapha_Lotfi_Resume_Software_EN.pdf",
    },
  };

  /* Bande de l'année 2027 : la période du stage se remplit une fois au chargement */
  const year = document.querySelector(".year");
  if (year) {
    if (reduceMotion.matches) {
      year.classList.add("is-static");
    } else {
      requestAnimationFrame(() => requestAnimationFrame(() => year.classList.add("is-filled")));
    }
  }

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
