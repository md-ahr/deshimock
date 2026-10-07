import { cacheLife, cacheTag } from "next/cache";

import { historyCacheTag, historyRunCacheTag } from "./cache-tags";
import {
  readHistoryByUserId as loadHistoryByUserId,
  readListHistoryByUserId,
  readSignedInUserId,
} from "./history.data";

export async function signedInUserId(): Promise<string | null> {
  "use cache: private";
  return readSignedInUserId();
}

export async function listHistoryByUserId(
  userId: string,
): Promise<Awaited<ReturnType<typeof readListHistoryByUserId>>> {
  "use cache";
  cacheTag(historyCacheTag(userId));
  cacheLife("minutes");
  return readListHistoryByUserId(userId);
}

export async function readHistoryByUserId(
  userId: string,
  id: string,
): Promise<Awaited<ReturnType<typeof loadHistoryByUserId>>> {
  "use cache";
  cacheTag(historyCacheTag(userId));
  cacheTag(historyRunCacheTag(id));
  cacheLife("hours");
  return loadHistoryByUserId(userId, id);
}
