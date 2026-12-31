export interface Testimonial {
  id: string;
  name: string;
  initials: string;
  roleOrOccasion: string;
  location: string;
  rating: number;
  quote: string;
  experienceUsed: string;
  source: string;
  date: string;
  avatar?: string;
}

export const GOOGLE_REVIEWS_URL = "https://maps.app.goo.gl/jkET4tBz8hHJDRhG6?g_st=ic";

export const TESTIMONIALS: Testimonial[] = [
  {
    id: "t1",
    name: "Ayesha Williams",
    initials: "AW",
    roleOrOccasion: "Private Celebration",
    location: "New York, NY",
    rating: 5,
    quote:
      "Click Click Booth was such a great addition to my event. Junior was amazing from the very beginning—he took the time to brainstorm ideas with me well before the event and really helped bring my vision to life. He made the entire process feel easy and stress-free. The setup looked beautiful and the photos came out so good. My guests loved it and it truly made the night even more special. I'm so happy I chose them!",
    experienceUsed: "Click Click Social",
    source: "Google & Client Review",
    date: "Verified Event",
  },
  {
    id: "t2",
    name: "Glenda Digangi",
    initials: "GD",
    roleOrOccasion: "Trader Joe's Company Party",
    location: "New Jersey",
    rating: 5,
    quote:
      "We had the best time using Click Click Booth at our company's store party! It was such a fun addition to the event—everyone was laughing, posing, and taking turns all day. The setup was super easy and professional, and the props were a big hit with our crew. The photos came out high-quality and were available instantly, which made it even more exciting. If you're planning a party, event, or team celebration, I highly recommend booking them. They helped make our crew party unforgettable!",
    experienceUsed: "Corporate Event Experience",
    source: "Google & Client Review",
    date: "Verified Event",
  },
  {
    id: "t3",
    name: "Crystal Perez",
    initials: "CP",
    roleOrOccasion: "Quinceañera & Keepsakes",
    location: "New Jersey",
    rating: 5,
    quote:
      "Junior and his team were amazing at my niece's quinceañera! Everyone loved the experience and the props were so fun—I saw guests return more than once for photo ops! We were able to receive our pics instantly by text message, AirDrop, or printout, and the keychains definitely made for a memorable keepsake. If you're looking for a professional and friendly team for your next event, Click Click should be your go-to. Looking forward to having them at my wedding!",
    experienceUsed: "Keychain Experience + Prints",
    source: "Google & Client Review",
    date: "Verified Event",
  },
  {
    id: "t4",
    name: "Maria Pozo",
    initials: "MP",
    roleOrOccasion: "Trader Joe's Company Party",
    location: "Tri-State Area",
    rating: 5,
    quote:
      "We had Click Click Booth at our Trader Joe's company party and they were absolutely amazing! From start to finish, everything about the experience was fun, seamless, and professional.",
    experienceUsed: "Click Click Social",
    source: "Google & Client Review",
    date: "Verified Event",
  },
  {
    id: "t5",
    name: "Giovonne D.",
    initials: "GD",
    roleOrOccasion: "Wedding Reception",
    location: "NJ / Tri-State",
    rating: 5,
    quote:
      "We had an amazing experience at our wedding! Everything was perfect from start to finish. They were extremely professional, punctual, and had everything set up and ready to go on time. Most importantly, the quality of the photos was incredible.",
    experienceUsed: "Wedding Experience",
    source: "The Knot 5.0 ★ Review",
    date: "Verified Wedding",
  },
  {
    id: "t6",
    name: "Symone M.",
    initials: "SM",
    roleOrOccasion: "Wedding Celebration",
    location: "NJ / Tri-State",
    rating: 5,
    quote:
      "We absolutely LOVED our experience with Click Click on our wedding day. The team was extremely kind to our guests and the quality of the photos were amazing! They helped us create custom props unique to our love story.",
    experienceUsed: "Custom Wedding Experience",
    source: "The Knot 5.0 ★ Review",
    date: "Verified Wedding",
  },
];
