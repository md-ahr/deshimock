import { marketingStats } from "@/src/ui/marketing";

export function MarketingStats() {
  const stats = marketingStats();

  return (
    <section
      aria-label="Product limits"
      className="border-border bg-card/40 border-y"
    >
      <dl className="mx-auto grid w-full max-w-6xl grid-cols-2 gap-8 px-4 py-12 sm:grid-cols-4">
        {stats.map((item) => (
          <div key={item.label} className="flex flex-col gap-1 text-center">
            <dt className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
              {item.label}
            </dt>
            <dd className="text-3xl font-semibold tracking-tight tabular-nums">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
