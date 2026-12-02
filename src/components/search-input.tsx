import { SearchIcon } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Kbd } from "@/components/ui/kbd"
import { useSlashFocus } from "@/hooks/use-slash-focus"

export function SearchInput({
  value,
  onChange,
  placeholder,
}: {
  value: string
  onChange: (value: string) => void
  placeholder: string
}) {
  const ref = useSlashFocus(() => onChange(""))

  return (
    <div className="relative">
      <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
      <Input
        ref={ref}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-9 rounded-full border-transparent bg-surface pr-9 pl-8 shadow-none focus-visible:bg-background [&::-webkit-search-cancel-button]:hidden"
      />
      {!value && (
        <Kbd className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 bg-background">
          /
        </Kbd>
      )}
    </div>
  )
}
