import Image from "next/image";
import Link from "next/link";

import { copy } from "@/src/config/copy";

export function BrandMark() {
  return (
    <Link
      href="/"
      className="inline-flex items-center"
      aria-label={copy.productName}
    >
      <Image
        src="/brand/deshimock-logo.webp"
        alt=""
        width={702}
        height={177}
        className="hidden h-8 w-auto dark:block"
        sizes="128px"
        priority
      />
      <Image
        src="/brand/deshimock-logo-light.webp"
        alt=""
        width={702}
        height={177}
        className="block h-8 w-auto dark:hidden"
        sizes="128px"
      />
    </Link>
  );
}
