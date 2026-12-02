import { cn } from "@/lib/utils"

/** A bold quotation-mark glyph: the app's mark. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={cn("size-5 fill-current", className)}
    >
      <path d="M4 18.5v-5.2C4 9 6.1 6.1 10.3 5l.9 1.9C9 7.7 7.9 9.2 7.8 11.4H11v7.1H4Zm9 0v-5.2C13 9 15.1 6.1 19.3 5l.9 1.9c-2.2.8-3.3 2.3-3.4 4.5H20v7.1h-7Z" />
    </svg>
  )
}
