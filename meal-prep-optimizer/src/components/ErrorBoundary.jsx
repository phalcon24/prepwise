import { Component } from "react"

// 🎓 Error Boundaries are CLASS components — one of the few
// times you'll still write a class in modern React.
// They catch JavaScript errors anywhere in the component tree
// and show a fallback UI instead of crashing the whole app.
// Hooks cannot do this — only class components can.

const gold = "#d4a853"

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  // Called when a child component throws
  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  // Good place to log to an error service like Sentry
  componentDidCatch(error, info) {
    console.error("Prepwise Error:", error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: "100vh", background: "#0a0a0a",
          display: "flex", flexDirection: "column",
          alignItems: "center", justifyContent: "center",
          padding: "2rem", textAlign: "center",
          fontFamily: "'DM Sans', sans-serif"
        }}>
          <div style={{ fontSize: "3.5rem", marginBottom: "1rem" }}>⚠️</div>
          <h2 style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: "1.5rem", color: "white",
            marginBottom: "0.5rem"
          }}>
            Something went wrong
          </h2>
          <p style={{ color: "#555", fontSize: "0.9rem", maxWidth: 360, lineHeight: 1.6, marginBottom: "1.5rem" }}>
            Prepwise hit an unexpected error. Your data is safe — just reload to continue.
          </p>
          {this.state.error && (
            <div style={{
              background: "#111", border: "1px solid #1e1e1e",
              borderRadius: 12, padding: "0.75rem 1rem",
              color: "#ef4444", fontSize: "0.78rem",
              fontFamily: "monospace", maxWidth: 400,
              marginBottom: "1.5rem", wordBreak: "break-word"
            }}>
              {this.state.error.message}
            </div>
          )}
          <button
            onClick={() => window.location.reload()}
            style={{
              padding: "0.85rem 2rem", borderRadius: 14, border: "none",
              background: `linear-gradient(135deg, ${gold}, #b8892e)`,
              color: "#0a0a0a", fontWeight: 700, cursor: "pointer",
              fontSize: "0.95rem"
            }}
          >
            Reload Prepwise
          </button>
        </div>
      )
    }
    return this.props.children
  }
}