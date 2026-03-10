// Shared API helper — wraps the Anthropic fetch call so components
// don't each need to repeat headers, model, and error handling.

export async function callClaude({ messages, max_tokens = 1024 }) {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": import.meta.env.VITE_ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens,
      messages,
    }),
  })

  if (!response.ok) {
    const errorBody = await response.json().catch(() => null)
    const message = errorBody?.error?.message
    throw new Error(message || `Request failed with status ${response.status}.`)
  }

  return response.json()
}
