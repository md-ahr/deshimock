import { expect, it } from "vitest";
import { acceptModelJson } from "./accept";

it("parses one JSON value and rejects extra text", () => {
  expect(
    acceptModelJson(
      '{"table":"employees","rows":[{"id":1,"name":"Fatema Akter","mobile":"01712345678"}]}',
    ).rows[0]!.name,
  ).toBe("Fatema Akter");
  expect(() =>
    acceptModelJson('```json\n{"table":"employees","rows":[]}\n```'),
  ).toThrow("invalid model json");
  expect(() =>
    acceptModelJson('{"table":"employees","rows":[]} trailing'),
  ).toThrow("invalid model json");
});
