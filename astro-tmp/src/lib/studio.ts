export const studio = {
  name: "Web Rehab STL",
  founder: "Jake",
  city: "Florissant",
  email: "hello@webrehabstl.com",
  phone: "(636) 448-3574",
  phoneHref: "tel:+16364483574",
  site: "https://webrehabstl.com",
  price: 1200,
  description:
    "Website checkup, repair, and rebuild for owner-run St. Louis businesses. Plain reports, fixed quotes, one direct contact.",
  areas: [
    {
      name: "St. Louis County",
      places: ["Florissant", "St. Louis", "Chesterfield", "Kirkwood", "Ballwin", "Bridgeton", "Hazelwood", "Maryland Heights", "Overland"],
    },
    {
      name: "St. Charles County",
      places: ["St. Charles", "O'Fallon, MO", "St. Peters", "Wentzville"],
    },
    {
      name: "Illinois side of the river",
      places: ["O'Fallon, IL", "Belleville", "Edwardsville", "East St. Louis", "Alton"],
    },
  ],
} as const;
