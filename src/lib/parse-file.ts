import type { Library } from "@/lib/types"
import { parseClippingsFile } from "@/lib/parse-clippings"
import { parseKoboDatabase } from "@/lib/parse-kobo"

export const ACCEPTED_FILES = {
  "application/vnd.sqlite3": [".sqlite"],
  "application/x-sqlite3": [".sqlite"],
  "application/octet-stream": [".sqlite"],
  "text/plain": [".txt"],
}

export async function parseLibraryFile(file: File): Promise<Library> {
  const isText = file.name.toLowerCase().endsWith(".txt")
  const books = isText
    ? parseClippingsFile(await file.text())
    : await parseKoboDatabase(await file.arrayBuffer())

  if (books.length === 0) {
    throw new Error(
      isText
        ? "No highlights found in this clippings file."
        : "No highlights found in this Kobo database."
    )
  }

  return { fileName: file.name, loadedAt: new Date().toISOString(), books }
}
