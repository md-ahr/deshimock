import { Faker, base, bn_BD } from "@faker-js/faker";

export interface SeededFaker {
  seed: number;
  faker: Faker;
  index: number;
  next(): void;
}

export function createSeededFaker(seed: number): SeededFaker {
  const faker = new Faker({ locale: [bn_BD, base] });
  faker.seed(seed);

  return {
    seed,
    faker,
    index: 0,
    next() {
      this.index++;
      faker.seed(seed + this.index);
    },
  };
}

export function seededChoice<T>(
  items: readonly T[],
  index: number,
  seed: number,
): T {
  return items[(index + seed) % items.length];
}

export function seededNumber(
  min: number,
  max: number,
  index: number,
  seed: number,
): number {
  return min + ((index + seed) % (max - min + 1));
}
