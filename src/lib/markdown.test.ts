import assert from "node:assert/strict";
import { test } from "node:test";
import { parseAnswer } from "./markdown.ts";

test("parses paragraphs, bullets and bold", () => {
  assert.deepEqual(parseAnswer("From the calls:\n\n*   In **Client call**, yes.\n- No"), [
    { bullet: false, parts: [{ text: "From the calls:", bold: false }] },
    { bullet: true, parts: [{ text: "In ", bold: false }, { text: "Client call", bold: true }, { text: ", yes.", bold: false }] },
    { bullet: true, parts: [{ text: "No", bold: false }] },
  ]);
});

test("leaves half-streamed bold and HTML as plain text", () => {
  assert.deepEqual(parseAnswer("**Clie"), [{ bullet: false, parts: [{ text: "**Clie", bold: false }] }]);
  assert.deepEqual(parseAnswer("<b>x</b>"), [{ bullet: false, parts: [{ text: "<b>x</b>", bold: false }] }]);
});
