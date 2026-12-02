import { readFileSync } from "node:fs";
import { expect, test } from "RUNNER";

test("the HTML entry mounts the web application", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  expect(html).toContain('id="root"');
  expect(html).toContain("/src/main.tsx");
});
