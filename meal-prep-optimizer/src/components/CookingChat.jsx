import { useState, useRef, useEffect, useCallback } from "react"
import { callClaude } from "../services/api"

const gold = "#d4a853"
const cardBg = "#111111"
const cardBorder = "#1e1e1e"

const SUGGESTIONS = [
  "How do I meal prep chicken for the week?",
  "What's a good substitute for tofu?",
  "How do I store prepped vegetables?",
  "Give me a quick 5-minute breakfast idea",
]

export default function CookingChat({ profile, mealPlan }) {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: `Hey! I'm your personal cooking assistant. I know your meal plan and preferences — ask me anything about cooking techniques, ingredient swaps, meal prep tips, or recipe help.`,
    },
  ])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const send = useCallback(async (text) => {
    const userText = text || input.trim()
    if (!userText || loading) return
    setInput("")

    const userMsg = { role: "user", content: userText }
    setMessages(prev => [...prev, userMsg])
    setLoading(true)

    try {
      const systemContext = `You are a helpful cooking assistant. The user has these preferences:
- Fitness goal: ${profile?.fitnessGoal || "not specified"}
- Dietary restrictions: ${profile?.dietaryRestrictions?.join(", ") || "none"}
- Allergies: ${profile?.allergies || "none"}
- Preferred proteins: ${profile?.proteins?.join(", ") || "not specified"}
- Cuisine style: ${profile?.cuisine || "any"}
- Cooking skill: ${profile?.skillLevel || "beginner"}
- Weekly prep time: ${profile?.prepTime || 60} minutes

Their current meal plan includes: ${mealPlan?.weeklyPlan?.slice(0, 2).map(d =>
  `${d.day}: ${Object.values(d.meals).map(m => m.name).join(", ")}`
).join("; ") || "not available"}.

Keep answers concise, practical, and friendly. Use bullet points for steps.`

      const history = [...messages, userMsg].map(m => ({
        role: m.role,
        content: m.role === "assistant" && m === messages[0]
          ? systemContext + "\n\n" + m.content
          : m.content,
      }))

      const data = await callClaude({ messages: history, max_tokens: 600 })
      const reply = data.content[0].text

      setMessages(prev => [...prev, { role: "assistant", content: reply }])
    } catch {
      setMessages(prev => [...prev, { role: "assistant", content: "Sorry, something went wrong. Please try again." }])
    } finally {
      setLoading(false)
    }
  }, [input, loading, messages, profile, mealPlan])

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  return (
    <div style={{ maxWidth: 620, margin: "0 auto", padding: "1.5rem 1.25rem", display: "flex", flexDirection: "column", height: "calc(100vh - 80px)" }}>

      <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.5rem", marginBottom: "0.25rem" }}>
        Ask the Chef
      </h2>
      <p style={{ color: "#555", fontSize: "0.82rem", marginBottom: "1rem" }}>
        Cooking help tailored to your meal plan and preferences
      </p>

      {/* Quick suggestions */}
      <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", marginBottom: "1rem" }}>
        {SUGGESTIONS.map(s => (
          <button
            key={s}
            onClick={() => send(s)}
            disabled={loading}
            style={{
              padding: "0.4rem 0.8rem", borderRadius: 999, fontSize: "0.75rem",
              border: `1px solid #2a2a2a`, background: "transparent",
              color: "#666", cursor: "pointer", transition: "all 0.15s",
            }}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: "0.75rem", paddingBottom: "1rem" }}>
        {messages.map((msg, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              justifyContent: msg.role === "user" ? "flex-end" : "flex-start",
            }}
          >
            <div style={{
              maxWidth: "80%",
              background: msg.role === "user" ? `rgba(212,168,83,0.15)` : cardBg,
              border: `1px solid ${msg.role === "user" ? gold : cardBorder}`,
              borderRadius: msg.role === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
              padding: "0.75rem 1rem",
              color: msg.role === "user" ? gold : "#cbd5e1",
              fontSize: "0.88rem",
              lineHeight: 1.6,
              whiteSpace: "pre-wrap",
            }}>
              {msg.content}
            </div>
          </div>
        ))}

        {loading && (
          <div style={{ display: "flex", justifyContent: "flex-start" }}>
            <div style={{ background: cardBg, border: `1px solid ${cardBorder}`, borderRadius: "18px 18px 18px 4px", padding: "0.75rem 1rem" }}>
              <div style={{ display: "flex", gap: "0.3rem" }}>
                {[0, 1, 2].map(i => (
                  <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: "#444", animation: `bounce 1.2s ease ${i * 0.2}s infinite` }} />
                ))}
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{ display: "flex", gap: "0.5rem", paddingTop: "0.75rem", borderTop: `1px solid ${cardBorder}` }}>
        <textarea
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask about cooking, substitutions, meal prep..."
          rows={2}
          style={{
            flex: 1, background: "#1a1a1a", border: "1px solid #2a2a2a",
            borderRadius: 12, padding: "0.65rem 0.9rem", color: "white",
            fontSize: "0.9rem", resize: "none", outline: "none", fontFamily: "inherit",
          }}
        />
        <button
          onClick={() => send()}
          disabled={loading || !input.trim()}
          style={{
            padding: "0 1.25rem", borderRadius: 12, border: "none",
            background: input.trim() ? `linear-gradient(135deg, ${gold}, #b8892e)` : "#1a1a1a",
            color: input.trim() ? "#0a0a0a" : "#444",
            fontWeight: 700, cursor: input.trim() ? "pointer" : "default",
            fontSize: "1.1rem", transition: "all 0.15s",
          }}
        >
          ↑
        </button>
      </div>

      <style>{`@keyframes bounce { 0%,80%,100%{transform:translateY(0)} 40%{transform:translateY(-6px)} }`}</style>
    </div>
  )
}
