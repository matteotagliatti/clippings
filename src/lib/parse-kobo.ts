import type { Book } from "@/lib/types"
import { compareTitles } from "@/lib/text"

const BOOKS_SQL = `
  SELECT
    IFNULL(ContentID, '') AS id,
    IFNULL(Title, '') AS title,
    IFNULL(Attribution, '') AS author
  FROM content
  WHERE ContentType = 6
    AND ___UserId IS NOT NULL
    AND ___UserId != ''
    AND ___UserId != 'removed'
    AND MimeType != 'application/x-kobo-html+pocket'
    AND EXISTS (
      SELECT 1 FROM bookmark
      WHERE bookmark.VolumeID = content.ContentID
        AND bookmark.Text != ''
        AND bookmark.Hidden = 'false'
    )`

const HIGHLIGHTS_SQL = `
  SELECT T.Text AS text
  FROM bookmark AS T
  WHERE T.VolumeID = ?
    AND T.Text != ''
    AND T.Hidden = 'false'
  ORDER BY T.DateCreated`

/** Parses a KoboReader.sqlite database entirely in the browser via sql.js. */
export async function parseKoboDatabase(
  buffer: ArrayBuffer
): Promise<Array<Book>> {
  // Loaded lazily so the ~1MB wasm only ships when a Kobo file is opened.
  const [{ default: initSqlJs }, { default: wasmUrl }] = await Promise.all([
    import("sql.js"),
    import("sql.js/dist/sql-wasm.wasm?url"),
  ])
  const SQL = await initSqlJs({ locateFile: () => wasmUrl })
  const db = new SQL.Database(new Uint8Array(buffer))

  try {
    const books: Array<Book> = []
    const bookRows = db.exec(BOOKS_SQL)[0]?.values ?? []
    const stmt = db.prepare(HIGHLIGHTS_SQL)

    for (const [id, title, author] of bookRows) {
      stmt.bind([id])
      const highlights = []
      while (stmt.step()) {
        const [text] = stmt.get()
        highlights.push({
          id: `#${highlights.length + 1}`,
          content: String(text),
        })
      }
      stmt.reset()

      books.push({
        id: String(id),
        title: String(title),
        author: String(author),
        source: "Kobo",
        highlights,
      })
    }
    stmt.free()

    return books.toSorted((a, b) => compareTitles(a.title, b.title))
  } finally {
    db.close()
  }
}
