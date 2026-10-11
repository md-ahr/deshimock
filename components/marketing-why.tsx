import { copy } from "@/src/config/copy";
import { marketingPoints } from "@/src/ui/marketing";

export function MarketingWhy() {
  const points = marketingPoints();

  return (
    <section className="border-border mx-auto w-full max-w-6xl border-t px-4 py-24">
      <div className="flex flex-col gap-12">
        <div className="flex max-w-2xl flex-col gap-2">
          <h2 className="text-3xl font-semibold tracking-tight">
            {copy.marketingWhy}
          </h2>
        </div>
        <ul className="grid list-none grid-cols-1 gap-8 sm:grid-cols-2">
          {points.map((point) => (
            <li
              key={point.title}
              className="border-border flex flex-col gap-2 border-l pl-6"
            >
              <p className="text-lg font-semibold tracking-tight text-pretty">
                {point.title}
              </p>
              <p className="text-muted-foreground text-base leading-7">
                {point.body}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
