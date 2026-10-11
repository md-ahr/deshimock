import { z } from "zod";

import { SEMANTICS } from "./types";

export const SemanticSchema = z.enum(SEMANTICS);

export const ClassificationSchema = z.object({
  mappings: z.record(z.string(), SemanticSchema),
});
