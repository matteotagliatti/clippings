import { Link, useNavigate, useParams } from "@tanstack/react-router"
import { FileTextIcon, XIcon } from "lucide-react"
import { useState } from "react"
import { Logo } from "@/components/logo"
import { HelpDialog } from "@/components/integrations/help-dialog"
import { ThemeToggle } from "@/components/theme-toggle"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { dismissLibrary, useBook, useLibraryState } from "@/lib/library-store"
import { pluralize } from "@/lib/text"

export function TopBar() {
  const { library } = useLibraryState()
  const { bookId } = useParams({ strict: false })
  const book = useBook(bookId ?? "")
  const navigate = useNavigate()
  const [confirmOpen, setConfirmOpen] = useState(false)

  if (!library) return null

  const handleDismiss = () => {
    dismissLibrary()
    void navigate({ to: "/" })
  }

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 bg-background/85 px-4 backdrop-blur-md">
      <nav className="flex min-w-0 items-center gap-2 text-sm">
        <Link to="/" className="flex shrink-0 items-center gap-2 font-medium">
          <Logo className="size-4" />
          Clippings
        </Link>
        {book && (
          <>
            <span className="text-muted-foreground/60">/</span>
            <span className="truncate text-muted-foreground">{book.title}</span>
          </>
        )}
      </nav>

      <div className="ml-auto flex items-center gap-1">
        <div className="mr-1 flex h-8 max-w-[min(22rem,55vw)] items-center gap-2 rounded-full bg-surface pr-1 pl-3 text-xs">
          <FileTextIcon className="size-3.5 shrink-0 text-muted-foreground" />
          <span className="truncate font-medium">{library.fileName}</span>
          <span className="hidden shrink-0 text-muted-foreground sm:inline">
            {pluralize(library.books.length, "book")}
          </span>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon-xs"
                className="rounded-full hover:bg-background"
                aria-label="Close file"
                onClick={() => setConfirmOpen(true)}
              >
                <XIcon />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Close file</TooltipContent>
          </Tooltip>
        </div>
        <HelpDialog />
        <ThemeToggle />
      </div>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent size="sm">
          <AlertDialogHeader>
            <AlertDialogTitle>Close {library.fileName}?</AlertDialogTitle>
            <AlertDialogDescription>
              Your highlights will be cleared from this browser. You can open
              the file again at any time.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={handleDismiss}>
              Close file
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </header>
  )
}
