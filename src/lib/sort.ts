export const SORTS = {
  title: "Title",
  author: "Author",
  highlights: "Most highlights",
} as const

export type Sort = keyof typeof SORTS
