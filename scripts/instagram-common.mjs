// Yhteiset apufunktiot: instagram-sync.mjs (API) ja instagram-import.mjs (Instaloader-vienti).

// Aihetagit, joilla sivut valitsevat julkaisunsa. Julkaisuun tulee tagi, jos
// kuvateksti sisältää hashtagin (#eraalkeet) tai jonkin avainsanoista.
// Jos sopivia julkaisuja ei ole tarpeeksi, sivu täyttää ruudukon uusimmilla.
export const TOPICS = {
  eraalkeet: /alkeis|avoimet ovet|aloittelij|kokeilemaan|kokeilemassa|beginner/i,
  erayritys: /polttar|yritys|työporuk|virkistyspäiv|tyky|kaveriporuk|team ?building/i,
  erakisat: /kisa|kilpailu|mitali|🥇|turnaus|cup\b/i,
  eratreenit: /treen|harjoitel|harjoituks|training/i,
};

export function tagsFor(caption) {
  const tags = new Set((caption.match(/#[\p{L}\p{N}_]+/gu) || []).map((t) => t.slice(1).toLowerCase()));
  for (const [tag, re] of Object.entries(TOPICS)) if (re.test(caption)) tags.add(tag);
  return [...tags];
}

export function altFrom(caption) {
  const text = caption.replace(/#[\p{L}\p{N}_]+/gu, "").replace(/@[\w.]+/g, "").replace(/\s+/g, " ").trim();
  return text ? `Instagram: ${text.slice(0, 110)}${text.length > 110 ? "…" : ""}` : "Instagram-julkaisu";
}

export function toYaml(list, { generator, source }) {
  // JSON-merkkijonot ovat kelvollista YAMLia, joten lainausmerkit hoituvat oikein.
  const q = (v) => JSON.stringify(v ?? "");
  const lines = [
    `# Tämä tiedosto generoidaan: ${generator}. Älä muokkaa käsin.`,
    `updated: ${q(new Date().toISOString())}`,
    `source: ${source}`,
    "posts:",
  ];
  for (const p of list) {
    lines.push(
      `  - id: ${q(p.id)}`,
      `    permalink: ${q(p.permalink)}`,
      `    image: ${q(p.image)}`,
      `    alt: ${q(p.alt)}`,
      `    caption: ${q(p.caption)}`,
      `    timestamp: ${q(p.timestamp)}`,
      `    type: ${q(p.type)}`,
      `    tags: [${p.tags.map(q).join(", ")}]`,
    );
  }
  return lines.join("\n") + "\n";
}
