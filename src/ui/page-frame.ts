export const pageFrame = {
  canvas: "bg-background flex min-h-svh flex-col",
  header: "border-border bg-background sticky top-0 z-10 border-b",
  headerInner:
    "mx-auto flex min-h-16 w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-4",
  main: "mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-8",
  previewAside:
    "min-[1280px]:sticky min-[1280px]:top-20 min-[1280px]:self-start",
} as const;
