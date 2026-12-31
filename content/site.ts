/**
 * Everything you are likely to edit lives in this file.
 *
 * Anything undecided is left empty, and its section stays off the site until it is filled in.
 */

import type { ArtName } from "@/components/service-art";

/** Main color: "burgundy" | "blue" | "purple". Values are in app/theme.css. */
export const theme: "burgundy" | "blue" | "purple" = "burgundy";

/**
 * Full address of the live site, e.g. "https://example.com". Undecided.
 * Shared links need it to find their picture. Until it is set, search engines are also asked to stay away.
 */
export const siteUrl: string | null = null;

export type Service = {
  name: string;
  /** The problem, in a client's words. */
  says: string;
  description: string;
  /** The animated drawing for it, from components/service-art.tsx. */
  art: ArtName;
};

/** Approved. The section leaves the live site if this list is empty. */
export const services: Service[] = [
  {
    name: "Brand and identity",
    says: "We look like everyone else on the street.",
    description: "A name, a look and a way of talking that people can pick out from across the road.",
    art: "street",
  },
  {
    name: "Websites",
    says: "Our website still has last year's menu.",
    description: "A site that answers what people came to ask, and that your own staff can keep up to date.",
    art: "website",
  },
  {
    name: "Events and launches",
    says: "The room's booked. Now we have to fill it.",
    description: "The page, the tickets and the push that gets people to pick a date and bring someone.",
    art: "table",
  },
  {
    name: "Social media",
    says: "We post when we remember to.",
    description: "A plan for what to post and when, made from what's actually happening at your place.",
    art: "calendar",
  },
  {
    name: "Photo and video",
    says: "It looks so much better in person.",
    description: "Pictures of the real room, the real food and the real light, so it looks right on a phone too.",
    art: "photo",
  },
];

/** One-tap openers for an enquiry. */
export const starters = [
  "We're opening soon and nobody knows.",
  "Our website is out of date.",
  "We have an event to fill.",
  "We need better photos.",
  "Honestly, we're not sure yet.",
];

/** Real people, with their agreement. Undecided. */
export const team: { name: string; role: string; photo: string }[] = [];

/** Real client quotes, with their agreement. Undecided. */
export const quotes: { text: string; name: string; company: string }[] = [];

/** Client names, only once each has agreed to be listed. Undecided. */
export const clients: string[] = [];

/** Contact details shown on the contact page and footer. Undecided. */
export const contact: { email: string | null; phone: string | null; address: string | null } = {
  email: null,
  phone: null,
  address: null,
};

export type Feature = { title: string; text: string; image: string; alt: string };

export type Project = {
  slug: string;
  /** Set to true once the project is cleared for publishing. */
  confirmed: boolean;
  name: string;
  city: string;
  url: string;
  summary: string;
  /**
   * The home page animation and the writing beside it, in the order it appears.
   * Tell it as a night at the venue: what the guest wants, what the team does. Not what screen it is on.
   * pair: guest laptop, admin laptop beside it, then phones.
   * turn: a phone, then two laptops back to back that turn round to the admin.
   */
  story: {
    sequence: "pair" | "turn";
    steps: { shows: "guests" | "team" | "phone"; title: string; text: string }[];
    /** Pages on screen: base paths, completed with -desktop.webp or -phone.webp. */
    laptop: string;
    phones: string[];
    /** The admin page on the second laptop, from public/work/admin. No real guest names, emails or numbers. */
    admin: string | null;
  };
  /** The project page: what each side can do, one real page of the site for each. Pictures come from /shots. */
  guests: Feature[];
  team: Feature[];
  /** One booking, in the order it happens. */
  night: { title: string; text: string }[];
  /** Phone captures, side by side. */
  phones: { src: string; alt: string }[];
  /** Everything else, as plain lists. */
  website: string[];
  /** The rest of the staff side, one line each. */
  admin: { title: string; text: string }[];
  /** Real, checked outcomes only. */
  results: string[];
  photos: { src: string; alt: string; width: number; height: number }[];
};

export const projects: Project[] = [
  {
    slug: "focus-social-club",
    confirmed: true,
    name: "Focus Social Club",
    city: "Washington, DC",
    url: "https://www.focussocialclub.com",
    summary: "A website where guests book tables, buy event tickets and plan birthdays, with one admin system behind it.",
    story: {
      sequence: "pair",
      steps: [
        { shows: "guests", title: "Someone wants a night out", text: "They see what's on at Focus, pick an event and buy their tickets there and then." },
        { shows: "team", title: "The team saves them a seat", text: "The booking is already in the admin system. Staff see every reservation, manage tickets, seat the room and scan guests in at the door." },
        { shows: "phone", title: "Then someone has a birthday", text: "So they're back, booking dinner for the group and a bottle package for the table." },
      ],
      laptop: "/work/focus-social-club-events",
      phones: ["/work/focus-social-club-reservations", "/work/focus-social-club-packages"],
      admin: "/work/admin/focus-social-club-floor-desktop.webp",
    },
    guests: [
      { title: "Buy a ticket", text: "Every event has its own page, with dates, times and ticket types. Guests pay there and then.", image: "/work/screens/focus-events.webp", alt: "Focus Social Club events page with upcoming events" },
      { title: "Reserve a table", text: "Dinner, brunch, a VIP table or the lounge. Pick a date, a time and how many are coming.", image: "/work/screens/focus-reservations.webp", alt: "Focus Social Club reservation form" },
      { title: "Host a night", text: "A birthday or private party gets its own page to share. Guests RSVP and buy tickets there, and the host can manage it.", image: "/work/screens/focus-private.webp", alt: "Focus Social Club private events page" },
      { title: "Become a member", text: "Personal plans are compared side by side, with what each one includes and what it costs.", image: "/work/screens/focus-plans.webp", alt: "Focus Social Club membership page" },
    ],
    team: [
      { title: "Run the reservations", text: "Event tickets, dinner, birthdays and packages, all in one list. Staff search for a guest, open the booking, change it, approve a dinner request or send the confirmation again.", image: "/work/screens/focus-bookings.webp", alt: "Admin reservations list with guest, tickets, event and payment columns" },
      { title: "Manage every ticket", text: "Each ticket type for each event, with its price and time slot. Staff can cap how many sell in a day, see who bought one and move a guest to a different ticket.", image: "/work/screens/focus-tickets.webp", alt: "Admin tickets page listing ticket types, time slots and prices" },
      { title: "Seat the room", text: "The day's bookings sit beside a plan of the floor. Tables, bar seats, stairs and the DJ booth are where they are in the building.", image: "/work/screens/focus-floor.webp", alt: "Admin floor plan with the day's bookings and numbered tables" },
      { title: "Fill the calendar", text: "Every event in one list, with its category, dates, status and ticket types.", image: "/work/screens/focus-calendar.webp", alt: "Admin list of events" },
      { title: "Keep the menu right", text: "Change a price or hide a dish with a switch. There's a button to bring the menu over from Toast, too.", image: "/work/screens/focus-menu.webp", alt: "Admin menu editor with prices and visibility switches" },
    ],
    night: [
      { title: "A guest books", text: "They buy a ticket or reserve a table on the website." },
      { title: "The team sees it", text: "The booking joins that day's list in the admin system." },
      { title: "It gets a table", text: "Staff place the party on the floor plan." },
      { title: "The door scans it", text: "Door staff check tickets with a phone camera, from their own staff page." },
    ],
    phones: [
      { src: "/work/screens/focus-phone-1.webp", alt: "Focus Social Club home page on a phone" },
      { src: "/work/screens/focus-phone-2.webp", alt: "Events on a phone" },
      { src: "/work/screens/focus-phone-3.webp", alt: "Reserving a table on a phone" },
      { src: "/work/screens/focus-phone-4.webp", alt: "Bottle service packages on a phone" },
    ],
    website: ["Events and tickets", "Table reservations", "Birthdays and private events", "Bottle service packages", "Memberships", "Food and drink menus", "Guest accounts", "Gallery and careers"],
    admin: [
      { title: "Door scanner", text: "Staff scan tickets at the entrance and see at once if they're valid." },
      { title: "Guest list", text: "Event and birthday guests, on a page for the door team." },
      { title: "Birthdays and celebrations", text: "Requests, host pages and who's coming." },
      { title: "Memberships", text: "The plans, and the people on them." },
      { title: "Packages and add-ons", text: "Bottle service, and extras to go with a booking." },
      { title: "Marketplace", text: "Products for sale, with a scanner for pickup." },
      { title: "Customers and VIP guests", text: "Who comes, and who gets looked after." },
      { title: "Invoices", text: "Written and kept in the same system." },
      { title: "Discounts and coupons", text: "Offers that apply at checkout." },
      { title: "Affiliates", text: "Referral links, and the commission they earn." },
      { title: "Email", text: "Campaigns and booking emails." },
      { title: "Reports", text: "Analytics, and a summary at the end of the day." },
    ],
    results: [],
    photos: [],
  },
  {
    slug: "friends-kitchen-and-cocktails",
    confirmed: true,
    name: "FRIENDS Kitchen & Cocktails",
    city: "Falls Church, Virginia",
    url: "https://washingtonlounge.com",
    summary: "A website for the menu, events and reservations, with an admin system the venue uses to run them.",
    story: {
      sequence: "turn",
      steps: [
        { shows: "phone", title: "It starts with happy hour", text: "Someone looks up the hours and the prices on the way out of work, then reserves a table." },
        { shows: "guests", title: "They come back for the party", text: "Brunch, a day party or a late one. They pick a date and get tickets for everyone." },
        { shows: "team", title: "The team knows who's coming", text: "Every booking for the day is on one list. Staff manage tickets, scan guests in and keep the menu and packages up to date." },
      ],
      laptop: "/work/friends-calendar",
      phones: ["/work/friends-happy-hour"],
      admin: "/work/admin/friends-reservations-desktop.webp",
    },
    guests: [
      { title: "Look at the menu", text: "Everything from happy hour bites to dessert, by section, with prices.", image: "/work/screens/friends-menu.webp", alt: "FRIENDS menu page" },
      { title: "Get tickets", text: "Each event has a page with the plan for the night and its ticket types.", image: "/work/screens/friends-event.webp", alt: "FRIENDS New Year's Eve event page with three ticket types" },
      { title: "Book a table or bottles", text: "Packages say what's included, how many they seat, the price and the deposit.", image: "/work/screens/friends-packages.webp", alt: "FRIENDS bottle and table packages" },
      { title: "Catch happy hour", text: "The hours, the starting prices and the full list, on one page.", image: "/work/screens/friends-happy-hour.webp", alt: "FRIENDS happy hour page" },
    ],
    team: [
      { title: "Run the reservations", text: "One day at a time: events, celebrations and packages together, with who has paid. Staff send a confirmation again, ask for the rest of a deposit or export the list.", image: "/work/screens/friends-bookings.webp", alt: "Admin reservations for one day, with guest, event, status and total" },
      { title: "Manage every ticket", text: "Set the types, prices and limits for each event, or share one daily limit between several. Free tickets go out as an invite link or a QR code.", image: "/work/screens/friends-tickets.webp", alt: "Admin ticket types for the New Year's Eve event" },
      { title: "Work the door", text: "Door staff get their own page on their phone. They scan the code or type it in, and look guests up on tonight's list.", image: "/work/screens/friends-door.webp", alt: "Door portal on a phone with a scanner and a guest list" },
      { title: "Keep the menu right", text: "Sections on the left, dishes and prices on the right. What staff save is what guests see.", image: "/work/screens/friends-admin-menu.webp", alt: "Admin menu editor with sections and prices" },
      { title: "Set the packages", text: "Bottle and table packages, each with a price, a deposit and its own checkout questions and add-ons.", image: "/work/screens/friends-admin-packages.webp", alt: "Admin packages page" },
    ],
    night: [
      { title: "A guest books", text: "They buy a ticket or reserve a package on the website." },
      { title: "They get a code", text: "The confirmation page shows a QR code for the door." },
      { title: "The list fills up", text: "Events, celebrations and packages all land on one guest list for the day." },
      { title: "The door scans it", text: "Door staff check people in with a phone camera, from their own staff page." },
    ],
    phones: [
      { src: "/work/screens/friends-phone-1.webp", alt: "FRIENDS home page on a phone" },
      { src: "/work/screens/friends-phone-2.webp", alt: "An event page on a phone" },
      { src: "/work/screens/friends-phone-3.webp", alt: "Happy hour on a phone" },
      { src: "/work/screens/friends-phone-4.webp", alt: "Packages on a phone" },
    ],
    website: ["Food and drink menus", "Events and tickets", "Bottle and table packages", "Private events with their own pages", "Happy hour", "Gallery", "Careers"],
    admin: [
      { title: "Events", text: "Dates, photos and descriptions, published when they're ready." },
      { title: "Private events", text: "Requests to approve, then a page for each host." },
      { title: "Add-ons", text: "Parking, bottle upgrades and merch, offered at checkout." },
      { title: "Agreements", text: "House policies guests accept before they reserve." },
      { title: "Affiliates", text: "Partners with their own ticket links and commission rates." },
      { title: "Contacts", text: "Messages from the website, and the form itself." },
      { title: "Email", text: "Campaigns, and a record of every message sent." },
      { title: "Careers", text: "Job openings and the applications that come in." },
      { title: "Staff and roles", text: "Each person gets a role that decides what they can open." },
    ],
    results: [],
    photos: [
      { src: "/work/photo-booth.webp", alt: "A booth at FRIENDS set with dishes, drinks and a table lamp", width: 3, height: 2 },
      { src: "/work/photo-orchid-cocktail.webp", alt: "A red cocktail topped with an orchid", width: 3, height: 4 },
      { src: "/work/photo-lamb-chops.webp", alt: "Lamb chops with mash and vegetables", width: 3, height: 4 },
    ],
  },
];
