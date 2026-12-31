export interface Occasion {
  id: string;
  slug: string;
  title: string;
  headline: string;
  subtitle: string;
  badge: string;
  heroImage: string;
  recommendedBoothIds: string[];
  whyChoosePoints: { title: string; desc: string; icon: string }[];
  galleryImages: string[];
  features: string[];
  packagesStarting: number;
}

export const OCCASIONS: Occasion[] = [
  {
    id: "weddings",
    slug: "weddings",
    title: "Weddings & Receptions",
    headline: "Timeless Keepsakes & Unfiltered Joy for Your Big Day",
    subtitle: "From romantic ceremony receptions to high-energy late-night afterparties, we provide white-glove photo booth entertainment your guests will talk about for years.",
    badge: "Most Cherished",
    heroImage: "/events/couple-glam-portrait.jpg",
    recommendedBoothIds: ["glam", "social", "keychain"],
    whyChoosePoints: [
      {
        title: "Guest Favor Solved",
        desc: "Ditch the trinkets guests leave behind. High-gloss prints and personalized keychains make unforgettable souvenirs.",
        icon: "HeartHandshake",
      },
      {
        title: "Curated Guestbook Keepsake",
        desc: "Our booth host pastes extra prints into your luxury album and assists guests in writing heartfelt messages.",
        icon: "BookOpen",
      },
      {
        title: "Kardashian Skin Smoothing",
        desc: "Our Click Glam filter ensures everyone from grandmother to the bridesmaids looks luminous and camera-ready.",
        icon: "Sparkles",
      },
      {
        title: "Zero Stress White-Glove Service",
        desc: "We coordinate directly with your wedding planner and venue for insurance COI, setup, and teardown.",
        icon: "ShieldCheck",
      },
    ],
    galleryImages: [
      "/events/glam-bw-strip.jpg",
      "/events/luxury-wedding-venue.jpg",
      "/events/couple-glam-portrait.jpg",
      "/events/keychain/keychain-sample-2.jpg",
    ],
    features: [
      "Custom wedding monogram overlay designed to match your stationery",
      "Choice of romantic backdrops: Luxe White, Champagne Shimmer, or Floral",
      "Attendant who dresses in formal black-tie attire",
      "Online digital gallery sent to couple within 72 hours",
      "Audio guestbook or wooden scrapbook bundle available",
    ],
    packagesStarting: 599,
  },
  {
    id: "corporate",
    slug: "corporate-events",
    title: "Corporate & Brand Activations",
    headline: "Boost Brand Engagement, Social Reach & High-Impact ROI",
    subtitle: "Empower experiential marketing campaigns, annual galas, trade conferences, and holiday parties with interactive branded content creation.",
    badge: "Enterprise Ready",
    heroImage: "/events/social/social-hero-banner.jpg",
    recommendedBoothIds: ["glam", "360", "social", "keychain", "roam"],
    whyChoosePoints: [
      {
        title: "Lead & Data Capture",
        desc: "Collect verified opt-in emails, phone numbers, and survey responses with every photo shared.",
        icon: "Database",
      },
      {
        title: "Instant Social Amplification",
        desc: "Attendees broadcast branded micro-videos and photos across LinkedIn, TikTok, and Instagram with pre-set event hashtags.",
        icon: "Share2",
      },
      {
        title: "Full Brand Customization",
        desc: "Complete hardware wraps, customized live touchscreens, branded microsites, and custom step-and-repeat backdrops.",
        icon: "Palette",
      },
      {
        title: "Fully Insured & Vendor Compliant",
        desc: "We supply $2M COIs, W-9s, vendor onboarding packets, and union-friendly logistics for major convention centers.",
        icon: "Building2",
      },
    ],
    galleryImages: [
      "/events/social/social-event-celebration-1.jpg",
      "/events/social/social-party-energy.jpg",
      "/events/social/social-crowd-cheer.jpg",
      "/events/print-in-hand.jpg",
    ],
    features: [
      "Custom branded microsite for live photo downloads",
      "Automated post-event data CSV export of attendee interactions",
      "AI portrait styling customized to your company branding or product themes",
      "Multiple simultaneous booth setups for multi-zone conventions",
      "Custom vinyl wrap branding for booth pillars and platform",
    ],
    packagesStarting: 750,
  },
  {
    id: "social",
    slug: "social-gatherings",
    title: "Social Gatherings & Celebrations",
    headline: "Unmatched Energy for Birthdays, Sweet 16s & Milestone Parties",
    subtitle: "Make your celebration the party everyone talks about. Fun props, energetic boomerangs, and instant phone delivery keep the dance floor buzzing.",
    badge: "Pure Fun",
    heroImage: "/events/event-party-celebration.jpg",
    recommendedBoothIds: ["social", "360", "keychain"],
    whyChoosePoints: [
      {
        title: "Fun for Every Generation",
        desc: "Intuitive touchscreens make it effortless for kids, teens, parents, and grandparents to join in the laughter.",
        icon: "Smile",
      },
      {
        title: "Instant Mobile Delivery",
        desc: "Guests tap their phone number or scan a live QR code and get high-res photos on their device in 5 seconds.",
        icon: "Smartphone",
      },
      {
        title: "Curated Themed Props",
        desc: "Trendy sunglasses, hilarious signs, feathered boas, and custom-ordered celebration phrases.",
        icon: "PartyPopper",
      },
      {
        title: "Affordable Package Tiers",
        desc: "Transparent hourly rates, no hidden fees, and flexible options designed to fit personal event budgets.",
        icon: "BadgePercent",
      },
    ],
    galleryImages: [
      "/events/banger-party-cheer.jpg",
      "/events/social/social-party-energy.jpg",
      "/events/keychain/keychain-guest-hands.jpg",
      "/events/event-guests-print.jpg",
    ],
    features: [
      "Birthdays, Sweet 16, Quinceañeras, Graduations, Anniversaries & Retirements",
      "Unlimited digital captures all night long",
      "Customized celebration screen with birthday honoree's name",
      "Live music-synced 360 slow-mo video option",
      "Full digital album link provided to host",
    ],
    packagesStarting: 499,
  },
  {
    id: "parties",
    slug: "private-parties",
    title: "Private Parties & Soirées",
    headline: "Intimate Luxury & Flawless Entertainment for Exclusive Gatherings",
    subtitle: "From private estate dinners and Hamptons beach houses to loft celebrations and rooftop cocktail soirées.",
    badge: "Exclusive Access",
    heroImage: "/events/social/social-event-celebration-1.jpg",
    recommendedBoothIds: ["glam", "roam", "social", "keychain"],
    whyChoosePoints: [
      {
        title: "Discreet VIP Attendants",
        desc: "Polite, well-mannered hosts trained for high-profile private residences and celebrity guest lists.",
        icon: "ShieldCheck",
      },
      {
        title: "Minimal Footprint",
        desc: "Compact open-air or roaming setups that fit naturally into penthouses, living rooms, or poolside cabanas.",
        icon: "Sparkles",
      },
      {
        title: "Instant Digital Keepsakes",
        desc: "Private online albums with guest PIN access and zero public exposure.",
        icon: "Lock",
      },
      {
        title: "Curated Bar & Cocktail Props",
        desc: "Classy acetate sunglasses, custom champagne flutes, and minimalist metallic signage.",
        icon: "Wine",
      },
    ],
    galleryImages: [
      "/events/social/social-event-celebration-1.jpg",
      "/events/print-in-hand.jpg",
      "/events/couple-glam-portrait.jpg",
      "/events/keychain/keychain-sample-1.jpg",
    ],
    features: [
      "Strict privacy & NDA compliance for residential and VIP hosts",
      "Compact sleek open-air footprint with wireless 5G sharing",
      "Custom typography monogram overlay matching event invitations",
      "Dedicated formal attendant dressed in all-black attire",
      "Free delivery within 35 miles of Jersey City HQ",
    ],
    packagesStarting: 550,
  },
];

