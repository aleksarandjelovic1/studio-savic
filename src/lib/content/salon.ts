export interface SalonStat {
  id: string;
  value: string;
  label: string;
}

export interface SalonTestimonial {
  author: string;
  role: string;
  rating: number;
  quote: string;
}

export const SALON_INFO = {
  name: "Savić Studio",
  owner: "Strahinja Savić",
  city: "Stari Banovci",
  country: "Srbija",
  fullLocation: "Stari Banovci, Srbija",
  instagramHandle: "@savicstudio",
  instagramUrl:
    process.env.NEXT_PUBLIC_INSTAGRAM_URL ||
    "https://www.instagram.com/savicstudio/",
  appStoreUrl: process.env.NEXT_PUBLIC_APP_STORE_URL || "#preuzmi-aplikaciju",
  playStoreUrl: process.env.NEXT_PUBLIC_PLAY_STORE_URL || "#preuzmi-aplikaciju",
  tagline: "Preciznost u svakom rezu. Moderan pristup muškom šišanju i nezi.",
  aboutStory:
    "Savić Studio je nastao 2022. godine u Starim Banovcima iz želje da svaki klijent dobije posvećen pristup, čistu tehniku i frizuru koja traje i nakon izlaska iz stolice. Iza salona stoji Strahinja Savić, fokusiran na moderne fade prelaze, urednu bradu i pažljivo odabrane profesionalne preparate za kućnu negu.",
  stats: [
    {
      id: "founded",
      value: "Od 2022.",
      label: "Od 2022. godine u Starim Banovcima",
    },
    {
      id: "clients",
      value: "1000+",
      label: "1000+ zadovoljnih klijenata",
    },
    {
      id: "experience",
      value: "4+ god.",
      label: "4+ godina iskustva u radu",
    },
  ] satisfies SalonStat[],
  featuredTestimonial: {
    author: "Marko Jovanović",
    role: "Redovan klijent",
    rating: 5,
    quote:
      "Najprecizniji fade u Starim Banovcima. Uvek tačan termin preko aplikacije, vrhunska atmosfera i preparati koji stvarno drže frizuru ceo dan.",
  } satisfies SalonTestimonial,
} as const;
