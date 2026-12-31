export interface PricingTier {
  id: string;
  name: string;
  badge?: string;
  popular?: boolean;
  price: number;
  duration: string;
  subtitle: string;
  boothChoice: string;
  features: string[];
  deposit: number;
}

export const PRICING_TIERS: PricingTier[] = [
  {
    id: "essential",
    name: "The Essential",
    price: 550,
    duration: "2 Hours Active Runtime",
    subtitle: "Perfect for intimate social gatherings, birthdays, and dinner celebrations.",
    boothChoice: "Click Click Social (Open-Air)",
    features: [
      "2 hours of unlimited booth runtime",
      "Unlimited digital photos, GIFs & boomerangs",
      "Instant SMS, Email & QR code delivery",
      "Custom single-frame digital overlay with event name",
      "Professional studio ring lighting setup",
      "Standard party props collection (fun glasses & signs)",
      "Choice of solid color or shimmer backdrop",
      "Dedicated on-site booth host",
      "Live web gallery delivered within 72 hours",
    ],
    deposit: 100,
  },
  {
    id: "signature",
    name: "The Signature",
    badge: "Most Popular",
    popular: true,
    price: 850,
    duration: "3 Hours Active Runtime",
    subtitle: "Our most requested package for unforgettable weddings, galas, and corporate mixers.",
    boothChoice: "Click Click Social OR Click Click Glam",
    features: [
      "3 hours of unlimited booth runtime",
      "Choice of Click Click Social or Kardashian-Style Glam",
      "Unlimited instant lab-quality 2x6 or 4x6 prints",
      "Custom monogram or corporate graphic design overlay",
      "Viral beauty skin-smoothing filter included",
      "Premium luxury props collection & velvet stanchions",
      "Choice of premium tension backdrop or pure white wall",
      "Dedicated professional booth concierge in formal attire",
      "Interactive live web gallery with guest download rights",
      "Certificate of Insurance (COI) included for venue",
    ],
    deposit: 100,
  },
  {
    id: "luxe",
    name: "The Luxe VIP",
    badge: "Ultimate Experience",
    price: 1299,
    duration: "4 Hours Active Runtime",
    subtitle: "Full-scale white-glove entertainment production for luxury weddings and brand activations.",
    boothChoice: "Any Booth (Social, Glam, Click 360, or Click & Roam)",
    features: [
      "4 hours of unlimited premium booth runtime",
      "Access to Click 360 Platform or Click & Roam Mobile",
      "Unlimited on-demand prints + Photo Magnet backing",
      "Handcrafted bamboo or velvet guestbook album managed on-site",
      "Dual sharing stations to eliminate guest waiting lines",
      "Custom neon sign rental or personalized backdrop decal",
      "Live slideshow streaming to venue screens",
      "Two dedicated technicians & energetic guest directors",
      "Full high-res digital gallery delivered within 24 hours",
      "Zero travel fee within 40 miles of Jersey City",
    ],
    deposit: 100,
  },
];

export const HOURLY_RATES = [
  { hours: 2, price: 550, note: "Minimum booking duration" },
  { hours: 3, price: 775, note: "Standard reception length" },
  { hours: 4, price: 995, note: "Full event coverage" },
  { hours: 5, price: 1200, note: "Extended evening celebration" },
];

