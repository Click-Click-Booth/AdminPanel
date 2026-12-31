export interface Experience {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  category: "photo" | "video" | "keepsake";
  priceStarting: number;
  featured: boolean;
  heroImage: string;
  galleryImages: string[];
  description: string;
  longDescription: string;
  features: string[];
  techSpecs: { label: string; value: string }[];
  idealFor: string[];
  includedAddons: string[];
  popularAddons: string[];
}

export const EXPERIENCES: Experience[] = [
  {
    id: "social",
    slug: "click-click-social",
    name: "Click Click Social",
    tagline: "The Modern Open-Air Digital & Print Booth for High Energy Events",
    category: "photo",
    priceStarting: 550,
    featured: true,
    heroImage: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?q=80&w=1200&auto=format&fit=crop",
    galleryImages: [
      "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?q=80&w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1520854221256-17451cc331bf?q=80&w=800&auto=format&fit=crop",
    ],
    description: "Sleek, interactive, and ultra-fast. Guests take studio-grade photos, animated GIFs, and boomerangs with instant text & QR delivery.",
    longDescription: "Click Click Social is our flagship open-air photo booth engineered for modern social celebrations and lively brand events. Equipped with commercial-grade studio ring lighting and an intuitive touchscreen, it lets your guests strike poses, create boomerangs, and immediately share their memories to Instagram, TikTok, SMS, and Email.",
    features: [
      "Unlimited digital captures & sessions",
      "Instant SMS, Email & QR code delivery",
      "Custom branded event overlay & live screen",
      "Studio-grade diffused beauty ring lighting",
      "High-resolution animated GIFs & Boomerangs",
      "Live online gallery delivered within 72 hours",
      "Friendly on-site professional booth concierge",
      "Curated luxury props & styling kit",
    ],
    techSpecs: [
      { label: "Footprint", value: "8ft x 8ft ideal space" },
      { label: "Power Requirement", value: "Standard 110V household outlet within 20ft" },
      { label: "Setup Time", value: "45–60 minutes prior to guest arrival" },
      { label: "Internet", value: "Built-in 5G cellular hotspot included" },
      { label: "Printing Speed", value: "Under 9 seconds per print (with print add-on)" },
    ],
    idealFor: ["Weddings", "Birthday Celebrations", "Bar / Bat Mitzvahs", "Corporate Happy Hours", "Galas"],
    includedAddons: ["Digital Gallery", "Custom Overlay", "Props Kit", "On-site Attendant"],
    popularAddons: ["Prints on Demand", "Custom 8x8 Tension Backdrop", "Photo Magnets", "Audio Guestbook"],
  },
  {
    id: "glam",
    slug: "click-click-glam",
    name: "Click Click Glam",
    tagline: "Iconic Kardashian-Style Black & White Editorial Studio Experience",
    category: "photo",
    priceStarting: 700,
    featured: true,
    heroImage: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=1200&auto=format&fit=crop",
    galleryImages: [
      "https://images.unsplash.com/photo-1509631179647-0177331693ae?q=80&w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?q=80&w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=800&auto=format&fit=crop",
    ],
    description: "The viral, skin-smoothing black & white celebrity booth. Professional studio strobe lighting and custom beauty algorithms make every guest look flawless.",
    longDescription: "Step into the red carpet world. Click Click Glam delivers that signature high-contrast black-and-white (or vibrant color) editorial portraiture perfected by celebrity galas. Using dedicated external flash strobes, optical diffusers, and our proprietary instant smoothing filter, each photograph looks like a high-fashion magazine spread.",
    features: [
      "Signature high-fashion skin smoothing algorithm",
      "High-contrast black & white and editorial color modes",
      "Studio flash strobe lighting with parabolic softbox",
      "Ultra-crisp 4x6 or 2x6 metallic or pearl photo prints",
      "Custom minimalist typography overlay for names & dates",
      "Pure clean tension white backdrop for studio aesthetic",
      "Full digital gallery with download permissions for guests",
      "White-glove booth attendant assisting every guest",
    ],
    techSpecs: [
      { label: "Footprint", value: "10ft x 10ft recommended" },
      { label: "Lighting", value: "Professional studio strobe with umbrella diffuser" },
      { label: "Backdrop", value: "Wrinkle-free solid white or marble tension fabric" },
      { label: "Prints", value: "Sublimation lab-quality waterproof prints" },
    ],
    idealFor: ["Luxury Weddings", "Black Tie Galas", "Fashion Week Parties", "VIP Corporate Receptions"],
    includedAddons: ["Beauty Filter", "White Tension Backdrop", "Attendant", "Digital Sharing"],
    popularAddons: ["4x6 Metallic Postcard Prints", "Custom Acrylic Guestbook", "Neon Sign Overlay"],
  },
  {
    id: "360",
    slug: "click-360",
    name: "Click 360 Video Booth",
    tagline: "360-Degree Slow-Motion Cinematic Video Platform",
    category: "video",
    priceStarting: 750,
    featured: true,
    heroImage: "/events/360-real-1.jpg",
    galleryImages: [
      "/events/360-real-1.jpg",
      "/events/360-real-2.jpg",
      "/events/360-real-3.jpg",
      "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=800&auto=format&fit=crop",
    ],
    description: "The ultimate showstopper. Guests step onto an elevated platform while a motorized high-speed camera revolves 360°, capturing dynamic music-synced slow-mo videos.",
    longDescription: "Turn your celebration into an immersive music video set. Up to 4–6 guests step onto our heavy-duty tempered glass stage while the mechanical arm glides smoothly around them. Within 20 seconds, our software blends dynamic speed ramps, reverse loops, custom audio tracks, and branded video graphics.",
    features: [
      "Motorized rotating arm with ultra-smooth speed control",
      "Holds 4–6 guests safely on wide anti-slip stage",
      "Cinematic slow-motion, boomerang & hyper-lapse effects",
      "Custom music soundtrack soundtrack synced to videos",
      "Branded motion graphics animated video border overlay",
      "Dual sharing stations for fast, zero-queue guest delivery",
      "Full surround safety perimeter stanchions & LED lighting",
      "Two dedicated technicians managing direction & queue",
    ],
    techSpecs: [
      { label: "Footprint", value: "12ft x 12ft clear flat space required" },
      { label: "Power", value: "Dedicated 15A 110V circuit" },
      { label: "Capacity", value: "Up to 5 adults (800 lbs max weight limit)" },
      { label: "Lighting", value: "Surround RGB multi-color LED tube pillars" },
    ],
    idealFor: ["Brand Activations", "Weddings", "Concerts & Afterparties", "Sweet 16s", "Product Launches"],
    includedAddons: ["Audio Sync", "Sharing Station", "LED Tube Lights", "2 Attendants"],
    popularAddons: ["Cold Spark Indoor Pyrotechnics", "Money Gun Prop Kit", "Custom Printed Stage Decal"],
  },
  {
    id: "keychain",
    slug: "keychain",
    name: "Keychain Experience",
    tagline: "Live On-Site Handcrafted Photo Keepsakes Guests Keep Forever",
    category: "keepsake",
    priceStarting: 350,
    featured: false,
    heroImage: "https://images.unsplash.com/photo-1513151233558-d860c5398176?q=80&w=1200&auto=format&fit=crop",
    galleryImages: [
      "https://images.unsplash.com/photo-1513151233558-d860c5398176?q=80&w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=800&auto=format&fit=crop",
    ],
    description: "Guests snap their photos and watch in delight as our on-site artisan cuts and hand-assembles crystal-clear custom acrylic keychains within seconds.",
    longDescription: "Looking for an unforgettable wedding favor or conference takeaway that won't get left on the reception table? The Keychain Experience pairs with any of our booth rentals to produce tactile, high-gloss acrylic keychains and photo magnet frames on demand.",
    features: [
      "Crystal-clear double-sided acrylic keychains",
      "Live precision cutting & on-demand assembly table",
      "Custom date, couple names, or brand logo etched/printed",
      "Includes gold or silver hardware split rings",
      "Zero waste — personalized favors every attendee cherishes",
      "Dedicated craft artisan attendant throughout the event",
    ],
    techSpecs: [
      { label: "Space Needed", value: "6ft table space adjacent to the booth" },
      { label: "Output", value: "Up to 90 assembled keychains per hour" },
      { label: "Options", value: "Rectangle (1.75 x 2.75 in), Square, or Circle" },
    ],
    idealFor: ["Weddings", "College Formals", "Bridal Showers", "Milestone Birthdays", "Corporate Gifting"],
    includedAddons: ["Assembly Station", "Clear Acrylic Shells", "Craft Attendant"],
    popularAddons: ["Custom Tassels & Ribbons", "Gift Bags with Personalized Tags"],
  },
  {
    id: "roam",
    slug: "click-roam",
    name: "Click & Roam",
    tagline: "Untethered Mobile Ring-Light Photographer Roaming Your Crowd",
    category: "photo",
    priceStarting: 590,
    featured: true,
    heroImage: "/events/social/social-party-energy.jpg",
    galleryImages: [
      "/events/social/social-crowd-cheer.jpg",
      "/events/banger-party-cheer.jpg",
      "/events/social/social-guest-interaction.jpg",
    ],
    description: "Capture guests right where the party happens. Our roaming photographer navigates the cocktail hour, dinner tables, and packed dance floors with a handheld studio ring-light.",
    longDescription: "Click & Roam frees the photo booth experience from a fixed corner. A dedicated, formally dressed photographer roams throughout your venue equipped with an ultra-bright handheld beauty ring light and high-resolution camera. Guests strike poses on the dance floor and instantly receive high-res digital captures via AirDrop, SMS, or QR code in seconds.",
    features: [
      "100% mobile — captures moments anywhere in your venue",
      "Studio-grade diffused handheld ring light for flattering skin tones",
      "Instant AirDrop, SMS & QR code sharing directly on the dance floor",
      "Custom branded graphic border overlay with event typography",
      "Live synchronization to master event gallery in real time",
      "Zero footprint — perfect for packed cocktail hours and dance floors",
    ],
    techSpecs: [
      { label: "Footprint", value: "0 sq ft (100% mobile roaming)" },
      { label: "Battery Life", value: "Up to 6 hours continuous portable operation" },
      { label: "Delivery", value: "Instant 5G AirDrop, SMS & QR sharing" },
      { label: "Lighting", value: "Calibrated 3200K-5600K diffused LED ring light" },
    ],
    idealFor: ["Cocktail Hours", "Packed Dance Floors", "VIP Lounges", "Multi-Room Venues", "Galas"],
    includedAddons: ["Roaming Host", "Instant Sharing", "Custom Overlay", "Online Gallery"],
    popularAddons: ["Live Projection Stream", "Sub-9s Wireless Print Station"],
  },
];

export interface AddOnItem {
  id: string;
  name: string;
  price: string;
  description: string;
  icon: string;
}

export const ADD_ONS: AddOnItem[] = [
  {
    id: "prints",
    name: "Unlimited On-Demand Prints",
    price: "$150",
    description: "Lab-grade dye-sublimation 2x6 strips or 4x6 postcards for every guest in the photo.",
    icon: "Printer",
  },
  {
    id: "magnets",
    name: "Instant Photo Magnets",
    price: "$125",
    description: "High-strength magnetic backing applied to prints so memories live on refrigerators forever.",
    icon: "Magnet",
  },
  {
    id: "scrapbook",
    name: "Luxury Wooden Scrapbook Kit",
    price: "$95",
    description: "Hardcover bamboo or linen guestbook, metallic pens, tape, and extra prints managed by our staff.",
    icon: "BookOpen",
  },
  {
    id: "slideshow",
    name: "Live Dynamic Slideshow",
    price: "$100",
    description: "Wirelessly stream incoming booth snaps onto venue projection screens or our 55\" 4K TV monitor.",
    icon: "Tv",
  },
  {
    id: "audiobook",
    name: "Vintage Telephone Audio Guestbook",
    price: "$175",
    description: "Retro rotary phone that records heartfelt, hilarious voicemail messages from your guests all night.",
    icon: "PhoneCall",
  },
  {
    id: "backdrop",
    name: "Custom Tension / Flower Backdrop",
    price: "$175",
    description: "Choose from 25+ luxury tension designs, shimmer walls, neon signs, or custom-printed logos.",
    icon: "Sparkles",
  },
  {
    id: "coi",
    name: "Venue Certificate of Insurance (COI)",
    price: "FREE",
    description: "Full $2M commercial liability policy naming your venue as additional insured upon request.",
    icon: "ShieldCheck",
  },
  {
    id: "extra-hour",
    name: "Additional Event Hour",
    price: "$175 / hr",
    description: "Keep the party running longer! Easily extend booth operating hours on-site or in advance.",
    icon: "Clock",
  },
];

