import { expect, it } from "vitest";

import { profileRowFromAuth } from "./profile-row";

it("builds a users row from auth metadata", () => {
  expect(
    profileRowFromAuth({
      id: "abc",
      email: "a@b.co",
      name: "Ahr",
    }),
  ).toEqual({ id: "abc", email: "a@b.co", name: "Ahr" });
  expect(
    profileRowFromAuth({ id: "abc", email: undefined, name: undefined }),
  ).toEqual({
    id: "abc",
    email: "abc@users.deshimock.local",
    name: "",
  });
});
