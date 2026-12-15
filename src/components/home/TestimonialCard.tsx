import Image from "next/image";
import { cn } from "@/lib/utils/format";

export interface TestimonialCardProps {
  quote: string;
  author: string;
  rating?: number;
  className?: string;
}

export function TestimonialCard({
  quote,
  author,
  rating = 5,
  className,
}: TestimonialCardProps) {
  return (
    <figure
      className={cn("flex flex-col border-y border-border/20 py-5 text-[20px]")}
    >
      <div className="relative pl-3">
        {/* Levi navodnik stoji tačno na levoj ivici gornjeg i donjeg bordera */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 select-none font-display text-[20px] font-normal leading-[1.35] text-foreground/45"
        >
          &ldquo;
        </span>

        {/* Glavni tekst recenzije u Bricolage Grotesque */}
        <blockquote
          className={cn(
            "font-display text-[20px] font-normal leading-[1.35] text-foreground mb-[24px]",
            className,
          )}
        >
          {quote.trim()}&rdquo;
        </blockquote>

        {/* Zvezdice i ime autora u istoj vertikalnoj ravni sa početkom teksta */}
        <figcaption className="mt-4 flex flex-col gap-1.5">
          <div
            className="inline-flex items-center"
            role="img"
            aria-label={`Ocena ${rating} od 5 zvezdica`}
          >
            <Image
              src="/vectors/stars.svg"
              alt=""
              width={116}
              height={20}
              aria-hidden="true"
              className="h-5 w-auto"
            />
          </div>

          <span className="font-sans text-lg font-normal text-foreground/80">
            {author}
          </span>
        </figcaption>
      </div>
    </figure>
  );
}
