"use strict";

const assert = require("node:assert/strict");
const { test } = require("node:test");
const { visitTranslatedAttributes } = require("./translation-attribute-keys");

function collect(...tags) {
  const found = [];
  visitTranslatedAttributes(
    tags,
    (tag, attribute) => Object.hasOwn(tag, attribute) ? [tag[attribute]] : [],
    (value) => value.replaceAll("&amp;", "&"),
    (value) => value.replace(/[\W]+/g, "-").toLowerCase(),
    (key) => /\w/.test(key),
    (...record) => found.push(record)
  );
  return found;
}

test("titles and placeholders use the explicit key from their own tag", () => {
  assert.deepEqual(collect(
    { title: "Updated A &amp; B warning", "data-key": "channel-warning" },
    { title: "Another title" },
    { placeholder: "Source name (optional)", "data-placeholder-key": "source-name" },
    { placeholder: "Enter room name" }
  ), [
    ["titles", "channel-warning", "Updated A & B warning"],
    ["titles", "another-title", "Another title"],
    ["placeholders", "source-name", "Source name (optional)"],
    ["placeholders", "enter-room-name", "Enter room name"],
  ]);
});

test("scheme-only HTTPS and dynamic attributes are skipped, but real hints are kept", () => {
  assert.deepEqual(collect(
    { placeholder: "https://" },
    { placeholder: "https://", "data-placeholder-key": "explicit-url-placeholder" },
    { placeholder: "Enter an https:// URL" },
    { title: "${dynamicTitle}" },
    { placeholder: "Room", "data-placeholder-key": "${dynamicKey}" }
  ), [
    ["placeholders", "explicit-url-placeholder", "https://"],
    ["placeholders", "enter-an-https-url", "Enter an https:// URL"],
    ["placeholders", "room", "Room"],
  ]);
});
