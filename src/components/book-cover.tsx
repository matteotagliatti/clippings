import { cn } from "@/lib/utils"

// Muted, paper-like tones for the generated covers.
const PALETTE = [
  { bg: "oklch(0.86 0.05 60)", fg: "oklch(0.32 0.05 50)" },
  { bg: "oklch(0.83 0.04 150)", fg: "oklch(0.3 0.04 160)" },
  { bg: "oklch(0.84 0.04 240)", fg: "oklch(0.3 0.05 250)" },
  { bg: "oklch(0.87 0.05 95)", fg: "oklch(0.34 0.05 80)" },
  { bg: "oklch(0.82 0.05 20)", fg: "oklch(0.32 0.06 20)" },
  { bg: "oklch(0.85 0.03 300)", fg: "oklch(0.32 0.04 300)" },
  { bg: "oklch(0.3 0.02 260)", fg: "oklch(0.9 0.02 80)" },
  { bg: "oklch(0.5 0.08 35)", fg: "oklch(0.95 0.02 80)" },
  { bg: "oklch(0.42 0.05 165)", fg: "oklch(0.94 0.02 120)" },
  { bg: "oklch(0.93 0.01 90)", fg: "oklch(0.25 0.01 90)" },
]

function hash(s: string) {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0
  return Math.abs(h)
}

/**
 * A typographic stand-in for a book cover, coloured deterministically from
 * the title so each book keeps the same look between visits.
 */
export function BookCover({
  title,
  author,
  className,
}: {
  title: string
  author: string
  className?: string
}) {
  const tone = PALETTE[hash(title + author) % PALETTE.length]

  return (
    <div
      aria-hidden="true"
      style={{ backgroundColor: tone.bg, color: tone.fg }}
      className={cn(
        "@container relative aspect-[2/3] overflow-hidden rounded-[3px] shadow-[0_1px_1px_rgb(0_0_0/0.08),0_10px_24px_-10px_rgb(0_0_0/0.35)]",
        // Spine shading.
        "before:absolute before:inset-y-0 before:left-0 before:w-[6%] before:bg-gradient-to-r before:from-black/15 before:to-white/10",
        className
      )}
    >
      <div className="flex h-full flex-col justify-between p-[10cqw] pl-[14cqw]">
        <span className="line-clamp-5 font-serif text-[12cqw] leading-[1.15] font-medium break-words hyphens-auto">
          {title}
        </span>
        {author && (
          <span className="line-clamp-2 text-[6.5cqw] tracking-[0.08em] uppercase opacity-75">
            {author}
          </span>
        )}
      </div>
    </div>
  )
}
