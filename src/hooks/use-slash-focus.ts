import { useEffect, useEffectEvent, useRef } from "react"

/** Focuses the returned input on "/" and blurs/clears it on Escape. */
export function useSlashFocus(onClear: () => void) {
  const ref = useRef<HTMLInputElement>(null)
  const clear = useEffectEvent(onClear)

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const input = ref.current
      if (!input) return
      const target = e.target as HTMLElement | null
      const typing =
        target?.isContentEditable ||
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA"

      if (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey) {
        e.preventDefault()
        input.focus()
        input.select()
      } else if (e.key === "Escape" && target === input) {
        clear()
        input.blur()
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  return ref
}
