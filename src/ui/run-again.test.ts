import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

it("clears RunAgain pending after the API finishes", () => {
  const source = readFileSync("components/download-bar.tsx", "utf8");
  const onClick = source.slice(
    source.indexOf("async function onClick"),
    source.indexOf("return (", source.indexOf("async function onClick")),
  );
  expect(onClick).toMatch(/finally\s*\{\s*setPending\(false\);?\s*\}/);
  expect(onClick.indexOf("router.push")).toBeGreaterThan(-1);
  expect(onClick.indexOf("finally")).toBeGreaterThan(
    onClick.indexOf("router.push"),
  );
});
