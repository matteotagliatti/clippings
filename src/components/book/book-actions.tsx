import { ChevronDownIcon, DownloadIcon, SendIcon } from "lucide-react"
import { useState } from "react"
import { HardcoverDialog } from "@/components/integrations/hardcover-dialog"
import { HardcoverIcon, NotionIcon } from "@/components/integrations/icons"
import { NotionDialog } from "@/components/integrations/notion-dialog"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { EXPORT_FORMATS, downloadBook } from "@/lib/export"
import type { Book } from "@/lib/types"

export function BookActions({ book }: { book: Book }) {
  const [dialog, setDialog] = useState<"notion" | "hardcover" | null>(null)

  return (
    <div className="flex flex-wrap gap-2">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="secondary" className="rounded-full">
            <DownloadIcon />
            Download
            <ChevronDownIcon className="text-muted-foreground" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          {EXPORT_FORMATS.map(({ format, label }) => (
            <DropdownMenuItem
              key={format}
              onSelect={() => downloadBook(book, format)}
            >
              {label}
              <span className="ml-auto pl-4 text-xs text-muted-foreground">
                .{format}
              </span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="secondary" className="rounded-full">
            <SendIcon />
            Send to
            <ChevronDownIcon className="text-muted-foreground" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuItem onSelect={() => setDialog("notion")}>
            <NotionIcon /> Notion
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setDialog("hardcover")}>
            <HardcoverIcon /> Hardcover
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <NotionDialog
        book={book}
        open={dialog === "notion"}
        onOpenChange={(open) => setDialog(open ? "notion" : null)}
      />
      <HardcoverDialog
        book={book}
        open={dialog === "hardcover"}
        onOpenChange={(open) => setDialog(open ? "hardcover" : null)}
      />
    </div>
  )
}
