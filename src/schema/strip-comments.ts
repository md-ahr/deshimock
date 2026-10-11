export function stripSqlComments(source: string): string {
  return source
    .replace(/--.*$/gm, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\/\/.*$/gm, "");
}

export function stripPrismaComments(source: string): string {
  return source.replace(/\/\/.*$/gm, "").replace(/\/\/\/.*$/gm, "");
}
