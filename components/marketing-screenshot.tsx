import Image, { type ImageProps } from "next/image";

type MarketingScreenshotProps = Omit<ImageProps, "className"> & {
  frameClassName?: string;
};

const frameClass = "border-border bg-card overflow-hidden rounded-2xl border";

export function MarketingScreenshot({
  frameClassName,
  alt,
  ...props
}: MarketingScreenshotProps) {
  return (
    <div className={[frameClass, frameClassName].filter(Boolean).join(" ")}>
      <Image
        {...props}
        alt={alt}
        className="h-auto w-full contrast-[1.08] hue-rotate-180 invert saturate-[1.05] dark:contrast-100 dark:hue-rotate-0 dark:invert-0 dark:saturate-100"
      />
    </div>
  );
}
