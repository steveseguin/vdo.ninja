"use strict";

// Prefer the same stable attribute keys as translations in lib.js.
function visitTranslatedAttributes(tags, extract, decode, keyFromVisibleText, hasKeyCharacters, visit) {
  for (const tag of tags) {
    const attrs = [
      ["title", "data-key", "titles"],
      ["placeholder", "data-placeholder-key", "placeholders"],
    ];
    for (const [attribute, alias, section] of attrs) {
      const raw = extract(tag, attribute)[0];
      if (!raw || raw.includes("${")) continue;
      const value = decode(raw);
      const override = extract(tag, alias)[0];
      const explicitKey = override && !override.includes("${") ? decode(override).trim() : "";
      if (!explicitKey && attribute === "placeholder" && value.trim() === "https://") continue;
      const key = explicitKey || keyFromVisibleText(raw);
      if (key && hasKeyCharacters(key)) visit(section, key, value);
    }
  }
}

module.exports = { visitTranslatedAttributes };
