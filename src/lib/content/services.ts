export interface SalonService {
  id: string;
  name: string;
  price: number;
  duration: string;
}

export const SALON_SERVICES: SalonService[] = [
  {
    id: "fade",
    name: "Fade",
    price: 1500,
    duration: "25 min",
  },
  {
    id: "fade-brada",
    name: "Fade + Brada",
    price: 2000,
    duration: "30 min",
  },
  {
    id: "sredjivanje-brade",
    name: "Sređivanje brade",
    price: 900,
    duration: "10 min",
  },
  {
    id: "klasicno-sisanje",
    name: "Klasično šišanje",
    price: 1000,
    duration: "10 min",
  },
  {
    id: "klasicno-brada",
    name: "Klasično + Brada",
    price: 1200,
    duration: "15 min",
  },
];
