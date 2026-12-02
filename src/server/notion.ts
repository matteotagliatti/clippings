import { createServerFn } from "@tanstack/react-start"

interface SendToNotionInput {
  /** Falls back to the NOTION_API_KEY env var when empty. */
  token: string
  /** Falls back to the NOTION_PAGE_ID env var when empty. */
  pageId: string
  title: string
  highlights: Array<string>
}

// Notion API limits: 2000 chars per rich_text item, 100 blocks per request.
const MAX_TEXT = 2000
const MAX_BLOCKS = 100

function toParagraphs(text: string) {
  const chunks: Array<string> = []
  for (let i = 0; i < text.length; i += MAX_TEXT)
    chunks.push(text.slice(i, i + MAX_TEXT))
  return {
    object: "block" as const,
    type: "quote" as const,
    quote: {
      rich_text: chunks.map((content) => ({
        type: "text" as const,
        text: { content },
      })),
    },
  }
}

export const getNotionDefaults = createServerFn({ method: "GET" }).handler(
  () => ({
    hasToken: Boolean(process.env.NOTION_API_KEY),
    hasPageId: Boolean(process.env.NOTION_PAGE_ID),
  })
)

export const sendToNotion = createServerFn({ method: "POST" })
  .validator((input: SendToNotionInput) => input)
  .handler(async ({ data }) => {
    const { Client } = await import("@notionhq/client")
    const auth = data.token.trim() || process.env.NOTION_API_KEY
    const pageId = data.pageId.trim() || process.env.NOTION_PAGE_ID
    if (!auth) throw new Error("Missing Notion API key")
    if (!pageId) throw new Error("Missing Notion page ID")

    const notion = new Client({ auth })
    const blocks = data.highlights.map(toParagraphs)

    const page = await notion.pages.create({
      parent: { page_id: pageId },
      properties: {
        title: {
          title: [{ text: { content: data.title.slice(0, MAX_TEXT) } }],
        },
      },
      children: blocks.slice(0, MAX_BLOCKS),
    })

    for (let i = MAX_BLOCKS; i < blocks.length; i += MAX_BLOCKS) {
      await notion.blocks.children.append({
        block_id: page.id,
        children: blocks.slice(i, i + MAX_BLOCKS),
      })
    }

    return { pageId: page.id }
  })
