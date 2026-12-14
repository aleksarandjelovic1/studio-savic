import Image from "next/image";
import { cn } from "@/lib/utils/format";

export interface StatCardProps {
  iconSrc: string;
  value: string;
  showPlus?: boolean;
  label: string;
  withBottomBorder?: boolean;
  className?: string;
}

export function StatCard({
  iconSrc,
  value,
  showPlus = true,
  label,
  withBottomBorder = false,
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-start p-[16px]",
        withBottomBorder && "border-b border-border/20 pb-6",
        className,
      )}
    >
      <Image
        src={iconSrc}
        alt=""
        width={32}
        height={32}
        aria-hidden="true"
        className="shrink-0"
      />

      <p className="mt-4 font-display text-[64px] font-medium leading-none text-foreground tracking-tighter">
        <span>{value}</span>
        {showPlus && <span className="ml-0.5 text-[48px] text-star">+</span>}
      </p>

      <p className="mt-1.5 font-sans text-[20px] font-normal text-foreground/60">
        {label}
      </p>
    </div>
  );
}
