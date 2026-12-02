import type { Book } from "@/lib/types"
import { compareTitles } from "@/lib/text"

interface ParsedClipping {
  title: string
  author: string
  text: string
}

/**
 * Parses the "My Clippings.txt" format used by Kindle and KOReader:
 *
 *   Book Title (Last, First)
 *   - Your Highlight on page X | Location Y-Z | Added on Date
 *
 *   Highlight text
 *   ==========
 */
export function parseClippingsFile(fileContent: string): Array<Book> {
  // Strip a UTF-8 BOM, which Kindle prepends to the first title.
  const entries = fileContent.replace(/^\uFEFF/, "").split(/==========\r?\n?/)
  const clippings: Array<ParsedClipping> = []

  for (const entry of entries) {
    const lines = entry.trim().split(/\r?\n/)
    if (lines.length < 2) continue

    const titleLine = lines[0].replace(/^\uFEFF/, "").trim()
    const match = titleLine.match(/^(.+?)\s*\(([^)]+)\)$/)

    let title = titleLine
    let author = ""
    if (match) {
      title = match[1].trim()
      const authorPart = match[2].trim()
      if (authorPart.includes(",")) {
        const [last, ...first] = authorPart.split(",")
        author = `${first.join(",").trim()} ${last.trim()}`.trim()
      } else {
        author = authorPart
      }
    }

    // Line 1 is metadata; skip blank lines after it.
    let start = 2
    while (start < lines.length && !lines[start].trim()) start++
    const text = lines.slice(start).join("\n").trim()

    if (text) clippings.push({ title, author, text })
  }

  const byBook = new Map<string, Array<ParsedClipping>>()
  for (const clipping of clippings) {
    const key = `${clipping.title}\u0000${clipping.author}`
    const group = byBook.get(key)
    if (group) group.push(clipping)
    else byBook.set(key, [clipping])
  }

  const books: Array<Book> = Array.from(byBook.values()).map(
    (group, index) => ({
      id: `clippings-${index}`,
      title: group[0].title,
      author: group[0].author,
      source: "Clippings",
      highlights: group.map((clipping, i) => ({
        id: `#${i + 1}`,
        content: clipping.text,
      })),
    })
  )

  return books.toSorted((a, b) => compareTitles(a.title, b.title))
}
