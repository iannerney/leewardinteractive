export type Project = {
  name: string;
  kind: "Client" | "Personal";
  year: string;
  summary: string;
  tags: string[];
  image: string;
  accent: string;
  links: { label: string; href: string }[];
};

export const projects: Project[] = [
  {
    name: "Thrive25",
    kind: "Client",
    year: "2024 – now",
    summary:
      "A personal health teammate for every employee. Labs, records, a personalized Blueprint and an AI advisor in one connected platform, across web and iOS.",
    tags: ["Web app", "iOS app", "AI", "Health"],
    image: "/projects/thrive25.webp",
    accent: "#4a5fd0",
    links: [
      { label: "thrive25.com", href: "https://www.thrive25.com/" },
      { label: "Web app", href: "https://app.thrive25.com/" },
      { label: "App Store", href: "https://apps.apple.com/us/app/thrive25/id6504301637" },
    ],
  },
  {
    name: "EasyTapList",
    kind: "Personal",
    year: "Product",
    summary:
      "Digital tap lists for breweries, bars and restaurants. Change a beer once and every TV menu board, QR code menu and website updates in seconds.",
    tags: ["SaaS", "Digital signage", "QR menus"],
    image: "/projects/easytaplist.webp",
    accent: "#e2b93b",
    links: [{ label: "easytaplist.com", href: "https://www.easytaplist.com/" }],
  },
  {
    name: "RangeRecap",
    kind: "Personal",
    year: "Product",
    summary:
      "Launch monitor analytics for golfers. Drop in a practice session and get a plain-language recap, honest stats and progress toward your goals.",
    tags: ["SaaS", "Data", "AI", "Golf"],
    image: "/projects/rangerecap.webp",
    accent: "#2e6b4f",
    links: [{ label: "rangerecap.com", href: "https://www.rangerecap.com/" }],
  },
  {
    name: "Skyway Bridge Status",
    kind: "Personal",
    year: "2017 – now",
    summary:
      "Is the Sunshine Skyway open? Real-time status for Tampa Bay commuters, pulled from FL511 and FHP every five minutes, with weather data collected toward a closure prediction model.",
    tags: ["Real-time data", "Community", "Tampa Bay"],
    image: "/projects/skyway.webp",
    accent: "#4fb3f0",
    links: [{ label: "skywaybridgestatus.com", href: "https://www.skywaybridgestatus.com/" }],
  },
];
