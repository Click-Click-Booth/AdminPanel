export interface ServiceArea {
  id: string;
  name: string;
  state: "NJ" | "NY" | "CT";
  badge?: string;
  description: string;
  popularVenues: string[];
  travelFee: string;
}

export const SERVICE_AREAS: ServiceArea[] = [
  {
    id: "jersey-city",
    name: "Jersey City, NJ",
    state: "NJ",
    badge: "Headquarters",
    description: "Our hometown base! Serving downtown waterfront venues, Journal Square, Liberty State Park, and Paulus Hook with priority availability and zero travel fees.",
    popularVenues: ["Liberty House Restaurant", "Maritime Parc", "Battello", "The Ashford", "Hudson Hall"],
    travelFee: "FREE (Local Hub)",
  },
  {
    id: "hoboken",
    name: "Hoboken, NJ",
    state: "NJ",
    description: "From Washington Street brownstones to Hudson River piers, we provide seamless setup for waterfront weddings and rooftop celebrations.",
    popularVenues: ["W Hoboken", "Kolo Klub", "Del Frisco's Grille", "Sorellina", "Antique Bar & Bakery"],
    travelFee: "FREE",
  },
  {
    id: "manhattan",
    name: "Manhattan, NYC",
    state: "NY",
    badge: "High Demand",
    description: "Experienced with NYC freight elevators, strict union load-in schedules, and fast turnaround for Midtown galas, SoHo lofts, and Chelsea galleries.",
    popularVenues: ["The Glasshouse", "Cipriani 42nd St", "Gotham Hall", "Tribeca Rooftop", "The Plaza Hotel"],
    travelFee: "Complimentary on Select Packages",
  },
  {
    id: "brooklyn",
    name: "Brooklyn, NYC",
    state: "NY",
    description: "Hip warehouse weddings, DUMBO waterfront views, and Bushwick industrial spaces love our 360 Video Booth and Glam setups.",
    popularVenues: ["The Liberty Warehouse", "Greenpoint Loft", "Weylin", "501 Union", "Brooklyn Winery"],
    travelFee: "Standard Mileage",
  },
  {
    id: "queens",
    name: "Queens & Long Island City",
    state: "NY",
    description: "Full coverage across Long Island City rooftops, Astoria banquet halls, and Flushing event spaces.",
    popularVenues: ["The Foundry", "Sound River Studios", "Ravel Hotel / Estate Garden", "Terrace on the Park"],
    travelFee: "Standard Mileage",
  },
  {
    id: "westchester",
    name: "Westchester & Hudson Valley",
    state: "NY",
    description: "Estate weddings, country club galas, and romantic Hudson River valley winery celebrations.",
    popularVenues: ["Tarrytown House Estate", "Whitby Castle", "Glen Island Harbour Club", "Blue Hill at Stone Barns"],
    travelFee: "Modest Travel Surcharge",
  },
  {
    id: "bergen-county",
    name: "Bergen & Essex Counties, NJ",
    state: "NJ",
    description: "From Paramus and Fort Lee to Montclair and West Orange, serving New Jersey's most prestigious reception venues.",
    popularVenues: ["The Highlawn", "The Manor", "Pleasantdale Chateau", "Venetian Banquet", "Il Tulipano"],
    travelFee: "FREE within 25 miles",
  },
  {
    id: "connecticut",
    name: "Greenwich & Stamford, CT",
    state: "CT",
    description: "Fairfield County luxury private estate weddings, country clubs, and corporate retreats.",
    popularVenues: ["Greenwich Country Club", "The Loading Dock", "Hyatt Regency Greenwich", "Waveny House"],
    travelFee: "Standard Travel Surcharge",
  },
];

