import { createServerFn } from "@tanstack/react-start"

interface HardcoverInput {
  token: string
  query: string
  variables?: Record<string, string | number | boolean | null>
}

/** Thin GraphQL proxy: Hardcover's API does not allow browser CORS requests. */
export const hardcoverRequest = createServerFn({ method: "POST" })
  .validator((input: HardcoverInput) => input)
  .handler(async ({ data }) => {
    const token = data.token.trim().replace(/^Bearer\s+/i, "")
    if (!token) throw new Error("Missing Hardcover API key")

    const resp = await fetch("https://api.hardcover.app/v1/graphql", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ query: data.query, variables: data.variables }),
    })

    const json = (await resp.json().catch(() => null)) as {
      data?: unknown
      errors?: Array<{ message: string }>
    } | null

    if (!resp.ok || json?.errors?.length) {
      throw new Error(
        json?.errors?.[0]?.message ||
          resp.statusText ||
          "Hardcover request failed"
      )
    }
    // Serialise as a string: the GraphQL payload shape is arbitrary JSON.
    return JSON.stringify(json?.data ?? null)
  })
