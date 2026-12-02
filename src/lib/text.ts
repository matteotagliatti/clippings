/**
 * Trims leading/trailing blank lines and whitespace, and capitalises the
 * first letter of each line (highlights often start mid-sentence).
 */
export function cleanHighlight(content: string): string {
  const lines = content.replace(/\r\n?/g, "\n").split("\n")

  while (lines.length > 0 && lines[0].trim() === "") lines.shift()
  while (lines.length > 0 && lines[lines.length - 1].trim() === "") lines.pop()

  return lines
    .map((line) => line.trim())
    .map((line) =>
      line.length > 0 && line[0] === line[0].toLowerCase()
        ? line[0].toLocaleUpperCase() + line.slice(1)
        : line
    )
    .join("\n")
}

export function pluralize(count: number, singular: string, plural?: string) {
  return `${count.toLocaleString()} ${count === 1 ? singular : (plural ?? `${singular}s`)}`
}

export function compareTitles(a: string, b: string) {
  return a.localeCompare(b, undefined, { sensitivity: "base" })
}
