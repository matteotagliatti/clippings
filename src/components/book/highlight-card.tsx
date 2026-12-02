import { CheckIcon, CopyIcon, Share2Icon, Trash2Icon } from "lucide-react"
import { useEffect, useState, useSyncExternalStore } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cleanHighlight } from "@/lib/text"

const subscribeNoop = () => () => {}

function Highlighted({ text, query }: { text: string; query: string }) {
  const term = query.trim()
  if (!term) return text
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  return text.split(new RegExp(`(${escaped})`, "gi")).map((part, i) =>
    i % 2 === 1 ? (
      <mark
        key={i}
        className="rounded-[2px] bg-yellow-200/80 text-inherit dark:bg-yellow-500/40"
      >
        {part}
      </mark>
    ) : (
      part
    )
  )
}

export function HighlightCard({
  number,
  content,
  bookTitle,
  query,
  onDelete,
}: {
  number: number
  content: string
  bookTitle: string
  query: string
  onDelete: () => void
}) {
  const text = cleanHighlight(content)
  const [copied, setCopied] = useState(false)
  const canShare = useSyncExternalStore(
    subscribeNoop,
    () => typeof navigator.share === "function",
    () => false
  )

  useEffect(() => {
    if (!copied) return
    const t = setTimeout(() => setCopied(false), 1600)
    return () => clearTimeout(t)
  }, [copied])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      toast.success("Copied to clipboard")
    } catch {
      toast.error("Couldn’t copy to clipboard")
    }
  }

  const share = async () => {
    try {
      await navigator.share({ title: bookTitle, text })
    } catch (error) {
      if ((error as Error).name !== "AbortError")
        toast.error("Couldn’t share highlight")
    }
  }

  return (
    <article className="group mb-4 break-inside-avoid rounded-xl bg-surface p-5 pb-3 transition-colors duration-200 hover:bg-surface-hover">
      <p className="text-[15px] leading-relaxed text-pretty whitespace-pre-line">
        <Highlighted text={text} query={query} />
      </p>
      <footer className="mt-3 flex h-7 items-center justify-between">
        <span className="text-xs text-muted-foreground tabular-nums">
          #{number}
        </span>
        <div className="flex gap-0.5 transition-opacity duration-150 group-focus-within:opacity-100 group-hover:opacity-100 pointer-fine:opacity-0">
          {canShare && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Share highlight"
                  onClick={share}
                  className="hover:bg-background"
                >
                  <Share2Icon />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Share</TooltipContent>
            </Tooltip>
          )}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Copy highlight"
                onClick={copy}
                className="hover:bg-background"
              >
                {copied ? (
                  <CheckIcon className="text-emerald-600" />
                ) : (
                  <CopyIcon />
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent>Copy</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Delete highlight"
                onClick={onDelete}
                className="hover:bg-background hover:text-destructive"
              >
                <Trash2Icon />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Delete</TooltipContent>
          </Tooltip>
        </div>
      </footer>
    </article>
  )
}
