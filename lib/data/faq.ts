export interface FAQItem {
  id: string;
  category: "booking" | "logistics" | "equipment" | "pricing" | "corporate";
  question: string;
  answer: string;
}

export const FAQS: FAQItem[] = [
  {
    id: "f1",
    category: "pricing",
    question: "How much does it cost?",
    answer:
      "Pricing varies depending on your event type, location, and duration—with packages starting at $489 and only a $100 deposit required to secure your date. Contact us for a customized quote and we will help tailor the ideal experience for your celebration.",
  },
  {
    id: "f2",
    category: "equipment",
    question: "What is the Click Click Experience?",
    answer:
      "Click Click Booths delivers modern, interactive photo and video experiences—including Click Click Social, Kardashian-style Click Click Glam, Click 360 slow-motion video, Click & Roam, and the Keychain Experience—designed to capture unforgettable moments at any celebration.",
  },
  {
    id: "f3",
    category: "booking",
    question: "What types of events are suitable?",
    answer:
      "Weddings, birthdays, Sweet 16s, Quinceañeras, corporate events, brand activations, holiday parties, graduations, school celebrations, and any milestone where you want guests to have fun and leave with lasting memories.",
  },
  {
    id: "f4",
    category: "equipment",
    question: "Do you provide props, and can you make custom props?",
    answer:
      "Yes! We provide a wide variety of fun and themed props—including hats, glasses, signs, masks, and more—at no extra charge. We can also design custom props tailored to your event theme, colors, or brand identity as an optional upgrade.",
  },
  {
    id: "f5",
    category: "equipment",
    question: "Is there a limit on the number of photos taken at my event?",
    answer:
      "No! All rentals include unlimited photo and video sessions throughout your booked hours so guests can step back in as many times as they like.",
  },
  {
    id: "f6",
    category: "equipment",
    question: "Can multiple experiences be combined for one event?",
    answer:
      "Yes! You can pair any experience together—such as combining Click Click Social or Glam with Click 360, Click & Roam, or the Keychain Experience—for a complete multi-station entertainment package.",
  },
  {
    id: "f7",
    category: "equipment",
    question: "How do guests and hosts receive copies of the photos and videos?",
    answer:
      "Guests receive captures instantly via text message, email, AirDrop, or QR code (plus 9-second lab-quality prints when selected). Within 72 hours after your event—often sooner—we email the host a full high-resolution digital gallery link to view, download, and share every moment.",
  },
  {
    id: "f8",
    category: "logistics",
    question: "Do you do outdoor events?",
    answer:
      "Yes! We can set up outdoors when weather permits on flat, dry ground. For sunny, hot, windy, or cloudy days, a sturdy tent, canopy, or covered area is required to protect the equipment and keep guests comfortable.",
  },
  {
    id: "f9",
    category: "logistics",
    question: "What areas do you service?",
    answer:
      "We proudly serve Jersey City, New Jersey, New York City, and the greater Tri-State area—including complimentary travel within 25 miles of Jersey City, NJ. If your celebration is outside our standard radius, reach out and we can arrange travel accommodations.",
  },
  {
    id: "f10",
    category: "booking",
    question: "How does the booking process work?",
    answer:
      "Booking is simple: submit your event details and we send you a customized proposal with experience options and pricing. Once approved, complete the quick booking form and pay a $100 deposit to lock in your date. Prior to your event, we confirm timelines, custom overlays, and any add-ons so everything runs seamlessly.",
  },
  {
    id: "f11",
    category: "booking",
    question: "How far in advance should we reserve our experience?",
    answer:
      "Popular weekend dates—especially during peak wedding and holiday seasons (May–October and December)—fill up quickly. We recommend reserving your date 6 to 9 months in advance, or as soon as your venue is confirmed.",
  },
  {
    id: "f12",
    category: "booking",
    question: "What happens if we need to reschedule our event date?",
    answer:
      "We understand timelines can shift! You may transfer your reservation to any new available calendar date within 12 months with at least 21 days' written advance notice at zero additional fee.",
  },
  {
    id: "f13",
    category: "logistics",
    question: "How much space, ceiling height, and power are required?",
    answer:
      "For Click Click Social or Glam, we recommend an 8ft x 8ft flat, dry space. For Click 360 (which comfortably fits 2–7 guests at once), we recommend a clear 10ft x 10ft to 12ft x 12ft footprint with at least 9ft ceiling clearance. One standard 3-prong 110V outlet within 25ft is all that is needed.",
  },
  {
    id: "f14",
    category: "logistics",
    question: "What time do you arrive for setup, and does setup count toward rental time?",
    answer:
      "Our team arrives 60 to 120 minutes before your contracted start time to set up, test lighting, configure connectivity, and style props. Setup and teardown never count toward your active rental hours.",
  },
  {
    id: "f15",
    category: "corporate",
    question: "Do you provide a Certificate of Insurance (COI) and corporate lead capture?",
    answer:
      "Yes! We carry a $2,000,000 commercial general liability insurance policy and provide a tailored COI naming your venue as additional insured upon request. For brand activations, we can also configure branded wraps, custom overlays, and attendee email/survey capture.",
  },
];
