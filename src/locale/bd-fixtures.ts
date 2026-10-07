export const DIVISIONS = [
  "Barishal",
  "Chattogram",
  "Dhaka",
  "Khulna",
  "Mymensingh",
  "Rajshahi",
  "Rangpur",
  "Sylhet",
] as const;

export const THANAS = [
  "Dhanmondi",
  "Gulshan",
  "Mirpur",
  "Uttara",
  "Kotwali",
  "Panchlaish",
  "Kotwali Model",
  "Sadar",
] as const;

export const BD_COMPANIES = [
  "Dhaka Trade House Ltd",
  "BRAC Enterprises",
  "Chattogram Logistics",
  "Sylhet Agro Supplies",
  "Grameen IT Services",
] as const;

export const BD_POSTCODES = ["1000", "1205", "3100", "4000", "4100"] as const;

export const WESTERN_CITIES = new Set(
  [
    "new york",
    "los angeles",
    "chicago",
    "houston",
    "springfield",
    "london",
    "paris",
    "berlin",
    "toronto",
    "sydney",
    "san francisco",
    "seattle",
    "boston",
    "miami",
  ].map((city) => city.toLowerCase()),
);
