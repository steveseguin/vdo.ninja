function decodeHtmlEntities(value) {
  const namedEntities = {
    amp: "&",
    apos: "'",
    gt: ">",
    lt: "<",
    nbsp: " ",
    quot: "\"",
  };

  return value.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (match, entity) => {
    if (entity[0] === "#") {
      const isHex = entity[1] && entity[1].toLowerCase() === "x";
      const codePoint = parseInt(entity.slice(isHex ? 2 : 1), isHex ? 16 : 10);
      return Number.isFinite(codePoint) ? String.fromCodePoint(codePoint) : match;
    }
    return Object.prototype.hasOwnProperty.call(namedEntities, entity)
      ? namedEntities[entity]
      : match;
  });
}

function unescapeSourceString(value) {
  return value
    .replace(/\\(["'])/g, "$1")
    .replace(/\\n/g, "\n")
    .replace(/\\r/g, "\r")
    .replace(/\\t/g, "\t")
    .replace(/\\\\/g, "\\");
}

function hasKeyCharacters(key) {
  return /[a-z0-9_]/i.test(key);
}

function extractAttributeValues(source, attributeName) {
  const values = [];
  const escapedName = attributeName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const matcher = new RegExp(`\\b${escapedName}\\s*=\\s*`, "gi");
  let match;

  while ((match = matcher.exec(source)) !== null) {
    let index = matcher.lastIndex;
    while (index < source.length && /\s/.test(source[index])) {
      index += 1;
    }

    let value = "";
    const first = source[index];
    const second = source[index + 1];

    if (first === "\\" && (second === "\"" || second === "'")) {
      const close = `\\${second}`;
      index += 2;
      const end = source.indexOf(close, index);
      if (end === -1) {
        continue;
      }
      value = source.slice(index, end);
      matcher.lastIndex = end + close.length;
    } else if (first === "\"" || first === "'") {
      const close = first;
      index += 1;
      let end = index;
      while (end < source.length) {
        if (source[end] === close && source[end - 1] !== "\\") {
          break;
        }
        end += 1;
      }
      if (end >= source.length) {
        continue;
      }
      value = source.slice(index, end);
      matcher.lastIndex = end + 1;
    } else {
      let end = index;
      while (end < source.length && !/[\s>/]/.test(source[end])) {
        end += 1;
      }
      value = source.slice(index, end);
      matcher.lastIndex = end;
    }

    values.push(value);
  }

  return values;
}

function extractHtmlLikeTags(source) {
  const tags = [];

  for (let index = 0; index < source.length; index += 1) {
    if (source[index] !== "<" || !/[a-zA-Z/!]/.test(source[index + 1] || "")) {
      continue;
    }

    const end = source.indexOf(">", index + 1);
    if (end === -1) {
      break;
    }

    tags.push(source.slice(index, end + 1));
    index = end;
  }

  return tags;
}

// Match lib.js: a title and a placeholder can have different keys on one tag.
function visitTranslatedAttributes(tags, visit) {
  const attributes = [
    ["title", "data-key", "titles"],
    ["placeholder", "data-placeholder-key", "placeholders"],
  ];
  for (const tag of tags) {
    for (const [attribute, override, section] of attributes) {
      const raw = extractAttributeValues(tag, attribute)[0];
      if (!raw || raw.includes("${")) continue;
      const value = decodeHtmlEntities(unescapeSourceString(raw));
      const explicit = extractAttributeValues(tag, override)[0];
      const key = explicit && !explicit.includes("${")
        ? decodeHtmlEntities(unescapeSourceString(explicit))
        : value.replace(/[\W]+/g, "-").toLowerCase();
      if (hasKeyCharacters(key)) visit(section, key, value);
    }
  }
}

module.exports = {
  decodeHtmlEntities, unescapeSourceString, hasKeyCharacters,
  extractAttributeValues, extractHtmlLikeTags, visitTranslatedAttributes,
};
