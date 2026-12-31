import type { Shot } from "@/lib/scene/shot";

/**
 * The device close-ups on the project pages. After changing a screenshot or an angle, open
 * /shots while the site runs on your computer and save the pictures again to public/work/screens.
 */
const laptop = { device: "laptop", size: [1600, 1000] } as const;
const phone = { device: "phone", size: [720, 1180] } as const;

/** Four ways to look at a laptop. The screen fills the picture, with a sliver of keyboard under it. */
const left = { ...laptop, turn: [0, 15, 0], up: 3 } satisfies Partial<Shot>;
const right = { ...laptop, turn: [0, -15, 0], up: 3 } satisfies Partial<Shot>;
const above = { ...laptop, turn: [0, -5, 0], up: 7 } satisfies Partial<Shot>;
const low = { ...laptop, turn: [0, 9, -2], up: 1 } satisfies Partial<Shot>;

const stand = (y: number) => ({ ...phone, turn: [0, y, 0], look: [0, 0.12, 0], width: 0.86, up: 3 }) satisfies Partial<Shot>;

export const shots: Shot[] = [
  { name: "focus-events", ...right, screen: "/work/focus-social-club-events-desktop.webp" },
  { name: "focus-reservations", ...left, screen: "/work/focus-social-club-reservations-desktop.webp" },
  { name: "focus-private", ...above, screen: "/work/focus-social-club-private-desktop.webp" },
  { name: "focus-plans", ...low, screen: "/work/focus-social-club-plans.webp" },
  { name: "focus-bookings", ...right, screen: "/work/admin/focus-social-club-reservations-desktop.webp" },
  { name: "focus-tickets", ...above, screen: "/work/admin/focus-social-club-tickets-desktop.webp" },
  { name: "focus-floor", ...left, screen: "/work/admin/focus-social-club-floor-desktop.webp" },
  { name: "focus-calendar", ...above, screen: "/work/admin/focus-social-club-events-desktop.webp" },
  { name: "focus-menu", ...right, screen: "/work/admin/focus-social-club-menu-desktop.webp" },
  { name: "friends-menu", ...left, screen: "/work/friends-menu-desktop.webp" },
  { name: "friends-event", ...right, screen: "/work/friends-event-desktop.webp" },
  { name: "friends-packages", ...low, screen: "/work/friends-bottle-packages.webp" },
  { name: "friends-happy-hour", ...above, screen: "/work/friends-happy-hour-desktop.webp" },
  { name: "friends-bookings", ...left, screen: "/work/admin/friends-reservations-desktop.webp" },
  { name: "friends-tickets", ...above, screen: "/work/admin/friends-tickets-desktop.webp" },
  { name: "friends-door", device: "phone", size: [1600, 1000], turn: [0, -20, 0], look: [0, 0.25, 0], width: 1.95, up: 3, screen: "/work/admin/friends-door-phone.webp" },
  { name: "friends-admin-menu", ...right, screen: "/work/admin/friends-menu-desktop.webp" },
  { name: "friends-admin-packages", ...left, screen: "/work/admin/friends-packages-desktop.webp" },
  { name: "focus-phone-1", ...stand(22), screen: "/work/focus-social-club-home-phone.webp" },
  { name: "focus-phone-2", ...stand(-14), screen: "/work/focus-social-club-events-phone.webp" },
  { name: "focus-phone-3", ...stand(14), screen: "/work/focus-social-club-reservations-phone.webp" },
  { name: "focus-phone-4", ...stand(-22), screen: "/work/focus-social-club-packages-phone.webp" },
  { name: "friends-phone-1", ...stand(22), screen: "/work/friends-home-phone.webp" },
  { name: "friends-phone-2", ...stand(-14), screen: "/work/friends-event-phone.webp" },
  { name: "friends-phone-3", ...stand(14), screen: "/work/friends-happy-hour-phone.webp" },
  { name: "friends-phone-4", ...stand(-22), screen: "/work/friends-packages-phone.webp" },
];
