import type { FooterColumn } from "./Footer.svelte";

/**
 * The footer every Indy Center app shows, `Footer`'s default `columns`: the
 * hub's own groups and labels, pilots first (design-system decision 0017).
 * Only pages that exist are listed.
 */
export const INDY_CENTER_FOOTER: readonly FooterColumn[] = [
  {
    heading: "Flying",
    links: [
      { href: "https://flyindycenter.com/events", label: "Events" },
      { href: "https://flyindycenter.com/feedback", label: "Feedback" },
      {
        href: "https://flyindycenter.com/staffing",
        label: "Request Staffing",
      },
    ],
  },
  {
    heading: "Controlling",
    links: [
      { href: "https://flyindycenter.com/roster", label: "Roster" },
      { href: "https://flyindycenter.com/bookings", label: "Bookings" },
      { href: "https://flyindycenter.com/visit", label: "Join Indy Center" },
      { href: "https://wiki.flyindycenter.com/docs/home", label: "Wiki" },
    ],
  },
  {
    heading: "About",
    links: [
      { href: "https://flyindycenter.com/staff", label: "Staff" },
      { href: "https://flyindycenter.com/partners", label: "Partners" },
      { href: "https://flyindycenter.com/contact", label: "Contact Us" },
    ],
  },
];
