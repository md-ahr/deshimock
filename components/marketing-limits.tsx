import { copy } from "@/src/config/copy";
import { marketingLimits } from "@/src/ui/marketing";

export function MarketingLimits() {
  const limits = marketingLimits();

  return (
    <section className="border-border mx-auto w-full max-w-6xl border-t px-4 py-24">
      <div className="flex flex-col gap-12">
        <div className="flex max-w-2xl flex-col gap-2">
          <h2 className="text-3xl font-semibold tracking-tight">
            {copy.marketingLimits}
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-16">
          <div className="border-border flex flex-col gap-4 border-l pl-6">
            <p className="text-2xl font-semibold tracking-tight text-pretty sm:text-3xl">
              {limits.trust}
            </p>
            <p className="text-muted-foreground max-w-md text-base leading-7">
              {limits.reset}
            </p>
          </div>
          <ul className="border-border divide-border list-none divide-y border-y">
            {limits.specs.map((item) => (
              <li
                key={item}
                className="text-foreground py-5 text-base leading-7 font-medium"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
