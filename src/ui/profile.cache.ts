import { cacheLife, cacheTag } from "next/cache";

import { profileCacheTag } from "./cache-tags";
import { readProfileRowByUserId, readSignedInAuthUser } from "./profile.data";

export async function signedInAuthUser() {
  "use cache: private";
  return readSignedInAuthUser();
}

export async function profileRowByUserId(userId: string) {
  "use cache";
  cacheTag(profileCacheTag(userId));
  cacheLife("hours");
  return readProfileRowByUserId(userId);
}
