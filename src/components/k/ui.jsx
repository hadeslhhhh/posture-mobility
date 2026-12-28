import { ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

// Small shared pieces for the Kinetiq look: serif headings, typewriter labels, paper cards, photo slots.

export function Eyebrow({ children, className }) {
  return <p className={cn("k-eyebrow", className)}>{children}</p>;
}

export function H1({ children, className }) {
  return <h1 className={cn("font-kserif text-[40px] font-normal leading-[1.05] tracking-[-0.01em] text-k-ink sm:text-[46px]", className)}>{children}</h1>;
}

export function Card({ children, className, as: Tag = "div", ...rest }) {
  return (
    <Tag className={cn("k-card", className)} {...rest}>
      {children}
    </Tag>
  );
}

const BTN = {
  primary: "bg-k-ink text-[#FAF8F3] hover:bg-[#3a352f] disabled:bg-[#b7b0a6] disabled:text-[#f3efe8]",
  ghost: "border border-k-line bg-k-paper text-k-ink hover:border-[#cfc6b8]",
  light: "bg-[#FAF8F3] text-k-ink hover:bg-white",
  clay: "border border-[#e3b99a] bg-k-paper text-[#a8643a] hover:bg-k-claySoft",
  sage: "bg-k-sage text-white hover:bg-[#6f7c68]",
};

export function Button({ children, variant = "primary", className, size = "md", ...rest }) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full font-ksans font-medium transition disabled:cursor-not-allowed",
        size === "lg" ? "px-7 py-3.5 text-[15px]" : size === "sm" ? "px-4 py-2 text-[13px]" : "px-6 py-3 text-[14.5px]",
        BTN[variant],
        className
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

export function Chip({ on, children, className, ...rest }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-3.5 py-1.5 text-[13px] transition",
        on ? "border-k-ink bg-k-ink text-[#FAF8F3]" : "border-k-line bg-k-paper text-k-soft hover:border-[#cfc6b8] hover:text-k-ink",
        className
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

// Striped placeholder where a hand-drawn illustration will go.
export function Photo({ label, className, dark = false, src, alt = "", fit = "cover" }) {
  if (src) {
    return (
      <div className={cn("overflow-hidden rounded-[14px] bg-[#F3EFE6]", className)}>
        <img src={src} alt={alt} loading="lazy" className={cn("h-full w-full", fit === "contain" ? "object-contain" : "object-cover")} />
      </div>
    );
  }
  return (
    <div
      className={cn(
        "grid place-items-center overflow-hidden rounded-[14px] border border-dashed",
        dark ? "border-white/15 bg-[#2f2a26]" : "k-photo border-[#d9cdb9]",
        className
      )}
    >
      <div className={cn("flex flex-col items-center gap-2 px-4 text-center", dark ? "text-white/45" : "text-k-mute")}>
        <ImageIcon className="h-4 w-4" strokeWidth={1.6} />
        {label && <span className="font-kmono text-[10.5px] uppercase leading-relaxed tracking-[0.22em]">{label}</span>}
      </div>
    </div>
  );
}

const LEVEL = {
  Gentle: "bg-[#E7E5DF] text-[#6E6A60]",
  Moderate: "bg-k-claySoft text-[#b06a3c]",
  Release: "bg-k-lilac text-k-lilacInk",
  Stretch: "bg-[#EFE3D3] text-[#8a6a45]",
  Activate: "bg-[#E7E5DF] text-[#6E6A60]",
  Integrate: "bg-k-ink text-[#FAF8F3]",
};
export function Tag({ children, className }) {
  return (
    <span className={cn("inline-block rounded-full px-2.5 py-[3px] font-kmono text-[10px] uppercase tracking-[0.18em]", LEVEL[children] || LEVEL.Gentle, className)}>
      {children}
    </span>
  );
}

// Four-step "check" boxes, styled like the reference.
export function CheckRow({ checked, onChange, children }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(
        "flex w-full items-start gap-3.5 rounded-[14px] border px-4 py-3.5 text-left text-[14.5px] leading-snug transition",
        checked ? "border-k-ink bg-[#F4F1EA] text-k-ink" : "border-k-line bg-k-paper text-k-soft hover:border-[#cfc6b8]"
      )}
    >
      <span className={cn("mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-[4px] border", checked ? "border-k-ink bg-k-ink text-white" : "border-[#bdb4a7]")}>
        {checked && (
          <svg viewBox="0 0 12 12" className="h-3 w-3" aria-hidden="true">
            <path d="M2.5 6.2l2.3 2.3 4.7-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </span>
      <span>{children}</span>
    </button>
  );
}

// Sticky note with a typewriter quote.
export function Note({ children, className }) {
  return (
    <div className={cn("relative mx-auto w-fit bg-[#FBF3E8] px-7 py-5 shadow-[0_12px_26px_-20px_rgba(43,39,35,0.45)]", className)}>
      <span aria-hidden="true" className="absolute -top-2 left-6 h-4 w-16 bg-[#E9D3BC]/80" />
      <p className="font-kmono text-[14px] text-k-soft">
        <span className="text-k-clay">“</span>
        {children}
        <span className="text-k-clay">”</span>
      </p>
    </div>
  );
}
