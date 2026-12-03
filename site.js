// Texts of version 2.0 (langues_2.js): help page and privacy policy, fourteen languages.
const COPY = window.PACHNEKO_LANGUES_2 || {};
// Only on privacy-1.html (v1.js): the policy of version 1.x, in the seven languages it was published in.
const OLD = window.PACHNEKO_POLICY_1 || null;

function pick(requested, among) {
  const tag = String(requested || "").replace("_", "-");
  if (among[tag]) return tag;
  const lower = tag.toLowerCase();
  if (lower.startsWith("zh")) return /hant|-tw|-hk|-mo/.test(lower) && among["zh-Hant"] ? "zh-Hant" : "zh";
  const short = lower.slice(0, 2);
  return among[short] ? short : "en";
}

const params = new URLSearchParams(location.search);
let language = pick(params.get("lang") || navigator.language, COPY);

function applyLanguage(code) {
  const copy = Object.assign({}, COPY[code] || COPY.en);
  document.documentElement.lang = copy.lang;
  document.documentElement.dir = copy.dir || "ltr";
  document.title = copy.title;
  const fixed = document.querySelector("#policy-v1");
  if (OLD && fixed) {
    // A language version 1.x was never published in shows its policy in English.
    const old = pick(code, OLD);
    Object.assign(copy, OLD[old]);
    fixed.lang = (COPY[old] || COPY.en).lang;
    fixed.dir = "ltr";
  }
  const listed = document.querySelector("#policy-2");
  if (listed) {
    listed.replaceChildren();
    (copy.policy || []).forEach(([heading, text]) => {
      const section = document.createElement("section");
      const title = document.createElement("h2");
      const body = document.createElement("p");
      title.textContent = heading;
      body.textContent = text;
      section.append(title, body);
      listed.append(section);
    });
  }
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const value = copy[element.dataset.i18n];
    if (value) element.textContent = value;
  });
  document.querySelectorAll("[data-lang-link]").forEach((link) => {
    const target = new URL(link.getAttribute("href"), location.href);
    target.searchParams.set("lang", code);
    link.href = target.pathname + target.search;
  });
  const picker = document.querySelector("#language");
  if (picker) picker.value = code;
}

document.addEventListener("DOMContentLoaded", () => {
  applyLanguage(language);
  const picker = document.querySelector("#language");
  if (picker) picker.addEventListener("change", () => {
    language = picker.value;
    const url = new URL(location.href);
    url.searchParams.set("lang", language);
    history.replaceState({}, "", url);
    applyLanguage(language);
  });
});
