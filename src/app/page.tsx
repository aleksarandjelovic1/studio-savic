import { Scissors, Sparkles, MapPin } from "lucide-react";
import { SALON_INFO } from "@/lib/content/salon";
import { SALON_SERVICES } from "@/lib/content/services";
import { formatPriceRSD } from "@/lib/utils/format";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui";
import Image from "next/image";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background text-foreground px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-[1176px] flex-col gap-12">
        {/* Zaglavlje i provera tipografije + tokena */}
        <section className="flex flex-col gap-6 border-b border-border/15 pb-12">
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="brand">Faza 1 — Dizajn sistem</Badge>
            <Badge variant="outline">
              <MapPin className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
              {SALON_INFO.fullLocation}
            </Badge>
          </div>

          <h1 className="text-display text-foreground">{SALON_INFO.name}</h1>

          <p className="max-w-2xl text-lg text-foreground/75 leading-relaxed">
            {SALON_INFO.tagline} Vlasnik: {SALON_INFO.owner}.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Button
              variant="primary"
              leftIcon={
                <Image
                  src="/vectors/button-icon.svg"
                  alt="Scissors"
                  width={24}
                  height={24}
                />
              }
            >
              Zakaži termin
            </Button>

            <Button variant="secondary">Istraži preparate</Button>

            <Button variant="outline">
              Instagram {SALON_INFO.instagramHandle}
            </Button>
          </div>
        </section>

        {/* Pregled statičnog cenovnika usluga */}
        <section className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <h2 className="text-section text-foreground">Cenovnik usluga</h2>
            <p className="text-sm text-foreground/65">
              Informativni pregled usluga salona ({SALON_SERVICES.length}{" "}
              usluga).
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SALON_SERVICES.map((service) => (
              <Card key={service.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle>{service.name}</CardTitle>
                    <Badge variant="default">{service.duration}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="font-display text-2xl font-medium text-foreground">
                    {formatPriceRSD(service.price)}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Provera statusnih badge-eva i citata */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Statusne varijante i tokeni</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap items-center gap-2.5">
              <Badge variant="default">Podrazumevano</Badge>
              <Badge variant="brand">Akcija</Badge>
              <Badge variant="success">Na stanju</Badge>
              <Badge variant="danger">Isteklo</Badge>
              <Badge variant="star">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                5.0 Ocena
              </Badge>
              <Badge variant="outline">Okvir</Badge>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Izdvojena recenzija klijenta</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <blockquote className="text-quote text-foreground">
                „{SALON_INFO.featuredTestimonial.quote}“
              </blockquote>
              <p className="text-sm text-star">
                {SALON_INFO.featuredTestimonial.author} —{" "}
                {SALON_INFO.featuredTestimonial.role}
              </p>
            </CardContent>
          </Card>
        </section>
      </div>
    </main>
  );
}
