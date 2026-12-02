import { useMutation } from "@tanstack/react-query"
import { ArrowUpIcon } from "lucide-react"
import { useDropzone } from "react-dropzone"
import { toast } from "sonner"
import { Logo } from "@/components/logo"
import { ThemeToggle } from "@/components/theme-toggle"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { setLibrary } from "@/lib/library-store"
import { ACCEPTED_FILES, parseLibraryFile } from "@/lib/parse-file"
import { pluralize } from "@/lib/text"
import { cn } from "@/lib/utils"

export function UploadScreen() {
  const parse = useMutation({
    mutationFn: parseLibraryFile,
    onSuccess: (library) => {
      setLibrary(library)
      const highlights = library.books.reduce(
        (n, b) => n + b.highlights.length,
        0
      )
      toast.success(
        `Loaded ${pluralize(highlights, "highlight")} from ${pluralize(library.books.length, "book")}`
      )
    },
  })

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    accept: ACCEPTED_FILES,
    multiple: false,
    noClick: true,
    disabled: parse.isPending,
    onDropAccepted: ([file]) => parse.mutate(file),
    onDropRejected: () =>
      toast.error("Unsupported file", {
        description: "Choose a KoboReader.sqlite or My Clippings.txt file.",
      }),
  })

  return (
    <div
      {...getRootProps()}
      className="flex h-svh flex-col p-4 pt-0 outline-none"
    >
      <input {...getInputProps()} />

      <header className="flex h-14 items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-medium">
          <Logo className="size-4" />
          Clippings
        </div>
        <ThemeToggle />
      </header>

      <main
        className={cn(
          "relative flex flex-1 flex-col items-center justify-center rounded-2xl bg-surface p-6 text-center transition-colors duration-200",
          isDragActive &&
            "bg-surface-hover ring-2 ring-foreground/15 ring-inset"
        )}
      >
        <div className="flex max-w-md flex-col items-center gap-6">
          <button
            type="button"
            onClick={open}
            disabled={parse.isPending}
            aria-label="Choose a file"
            className={cn(
              "grid size-16 place-items-center rounded-full bg-background shadow-[0_1px_2px_rgb(0_0_0/0.06),0_8px_24px_-12px_rgb(0_0_0/0.25)] transition-transform duration-200 hover:-translate-y-0.5",
              isDragActive && "-translate-y-1 scale-105"
            )}
          >
            {parse.isPending ? (
              <Spinner className="size-5" />
            ) : (
              <ArrowUpIcon className="size-5" />
            )}
          </button>

          <div className="space-y-2">
            <h1 className="text-2xl font-medium tracking-tight text-balance sm:text-3xl">
              {parse.isPending
                ? "Reading your highlights…"
                : isDragActive
                  ? "Drop to open"
                  : "Drop your highlights here"}
            </h1>
            <p className="text-sm text-pretty text-muted-foreground">
              <span className="font-medium text-foreground">
                KoboReader.sqlite
              </span>{" "}
              from a Kobo, or{" "}
              <span className="font-medium text-foreground">
                My Clippings.txt
              </span>{" "}
              from a Kindle or KOReader.
            </p>
          </div>

          <Button
            size="lg"
            className="rounded-full px-5"
            onClick={open}
            disabled={parse.isPending}
          >
            Choose file
          </Button>

          {parse.isError && (
            <p role="alert" className="text-sm text-destructive">
              {parse.error.message}
            </p>
          )}
        </div>

        <footer className="absolute inset-x-6 bottom-6 flex flex-col items-center justify-between gap-1 text-xs text-muted-foreground sm:flex-row sm:items-end sm:text-left">
          <p>
            <em className="text-foreground">Every highlight, in one place.</em>
            <br className="hidden sm:block" /> Files are read in your browser
            and never uploaded.
          </p>
          <p>Kobo · Kindle · KOReader</p>
        </footer>
      </main>
    </div>
  )
}
