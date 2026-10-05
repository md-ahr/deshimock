import { expect, it } from "vitest";
import { unzipSync } from "fflate";
import { zipCsvs } from "./zip";

it("packs both CSV names into the archive", () => {
  const archive = zipCsvs({
    "employees.csv": "id,notes\n",
    "payroll_items.csv": "id\n",
  });
  expect(Object.keys(unzipSync(archive)).sort()).toEqual([
    "employees.csv",
    "payroll_items.csv",
  ]);
});
