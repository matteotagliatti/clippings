import type { Highlight } from "@/lib/types"
import { hardcoverRequest } from "@/server/hardcover"

export interface HardcoverBook {
  bookId: number
  title: string
  author?: string
  slug?: string
  coverUrl?: string
}

type Json = Record<string, unknown>
const obj = (v: unknown): Json =>
  v && typeof v === "object" ? (v as Json) : {}
const str = (v: unknown) => (typeof v === "string" ? v : undefined)

async function request<T = Json>(
  token: string,
  query: string,
  variables?: Record<string, string | number>
): Promise<T> {
  return JSON.parse(
    await hardcoverRequest({ data: { token, query, variables } })
  ) as T
}

/** Hardcover's search returns Typesense results in a few possible shapes. */
function extractHits(results: unknown): Array<unknown> {
  let value = results
  if (typeof value === "string") {
    try {
      value = JSON.parse(value)
    } catch {
      return []
    }
  }
  if (Array.isArray(value)) return value
  const o = obj(value)
  if (Array.isArray(o.hits)) return o.hits
  if (Array.isArray(o.items)) return o.items
  return []
}

export async function searchHardcoverBooks(
  token: string,
  title: string,
  author: string
): Promise<Array<HardcoverBook>> {
  const data = await request(
    token,
    `query Search($q: String!, $per: Int!, $page: Int!) {
      search(query: $q, query_type: "books", per_page: $per, page: $page, sort: "activities_count:desc") {
        results
      }
    }`,
    { q: `${title} ${author}`.trim(), per: 10, page: 1 }
  )

  const found = extractHits(obj(data.search).results)
    .map((hit): HardcoverBook | null => {
      const h = obj(hit)
      const doc = h.document ? obj(h.document) : h
      const id = Number(doc.book_id ?? doc.id)
      if (!id || Number.isNaN(id)) return null
      return {
        bookId: id,
        title: str(doc.title) ?? "",
        author:
          str(doc.author_name) ??
          str(doc.primary_author) ??
          str(obj(doc.author).name) ??
          (Array.isArray(doc.author_names)
            ? str(doc.author_names[0])
            : undefined),
        slug: str(doc.slug),
        coverUrl: str(obj(doc.image).url) ?? str(obj(doc.cover).url),
      }
    })
    .filter((b): b is HardcoverBook => b !== null)

  if (found.length > 0) return found

  // Fallback: plain ilike filter on title and author.
  const fallback = await request<{ books?: Array<unknown> }>(
    token,
    `query BooksByTitleAuthor($title: String!, $author: String!) {
      books(
        order_by: { users_read_count: desc }
        where: { _and: [
          { title: { _ilike: $title } }
          { contributions: { author: { name: { _ilike: $author } } } }
        ] }
        limit: 10
      ) { id title slug cached_contributors image { url } }
    }`,
    { title: `%${title}%`, author: `%${author}%` }
  )

  return (fallback.books ?? []).map((raw) => {
    const b = obj(raw)
    const contributors = Array.isArray(b.cached_contributors)
      ? b.cached_contributors
      : []
    return {
      bookId: Number(b.id),
      title: str(b.title) ?? "",
      author: str(obj(obj(contributors[0]).author).name),
      slug: str(b.slug),
      coverUrl: str(obj(b.image).url),
    }
  })
}

function normalizeQuote(text: string): string {
  const lines = text
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((l) => l.trim())
  while (lines.length && !lines[0]) lines.shift()
  while (lines.length && !lines[lines.length - 1]) lines.pop()
  // Collapse runs of blank lines.
  return lines.filter((l, i) => l || lines[i - 1]).join("\n")
}

const uploadedKey = (bookId: number) => `hardcoverUploaded:${bookId}`

function getUploaded(bookId: number): Set<string> {
  try {
    const arr: unknown = JSON.parse(
      localStorage.getItem(uploadedKey(bookId)) ?? "[]"
    )
    return new Set(Array.isArray(arr) ? (arr as Array<string>) : [])
  } catch {
    return new Set()
  }
}

/**
 * Posts each highlight as a quote. Highlights already uploaded from this
 * browser are skipped (local-only dedupe). Returns the number posted.
 */
export async function postQuotesToHardcover(
  token: string,
  hardcoverBookId: number,
  highlights: Array<Highlight>
): Promise<number> {
  const uploaded = getUploaded(hardcoverBookId)
  let posted = 0

  try {
    for (const hl of highlights) {
      if (uploaded.has(hl.id)) continue
      await request(
        token,
        `mutation PostQuote($book_id: Int!, $entry: String!, $privacy: Int!) {
          insert_reading_journal(object: {
            book_id: $book_id,
            event: "quote",
            tags: { spoiler: false, category: "quote", tag: "" },
            entry: $entry,
            privacy_setting_id: $privacy
          }) { errors }
        }`,
        {
          book_id: hardcoverBookId,
          entry: normalizeQuote(hl.content),
          privacy: 1,
        }
      )
      uploaded.add(hl.id)
      posted++
    }
  } finally {
    // Persist progress even if a request fails midway.
    localStorage.setItem(
      uploadedKey(hardcoverBookId),
      JSON.stringify([...uploaded])
    )
  }
  return posted
}
