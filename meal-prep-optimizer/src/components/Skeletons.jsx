// 🎓 Skeleton screens show placeholder UI while content loads.
// They feel faster than spinners because the layout is visible immediately.
// Used by YouTube, LinkedIn, Facebook — every major app.

// pulse style defined once, reused by every Block
const pulse = {
  background: "linear-gradient(90deg, #1a1a1a 25%, #242424 50%, #1a1a1a 75%)",
  backgroundSize: "200% 100%",
  animation: "shimmer 1.5s infinite",
}

// 🔧 FIX: width always passed as string ("60px", "100%", "30%")
// so CSS inline styles work correctly. Numbers without units are ignored.
function Block({ width = "100%", height = 16, style = {} }) {
  return (
    <div style={{ ...pulse, width, height, borderRadius: 8, flexShrink: 0, ...style }} />
  )
}

export function FormSkeleton() {
  return (
    <div style={{ maxWidth: 580, margin: "0 auto", padding: "2rem 1.25rem" }}>
      <div style={{ textAlign: "center", marginBottom: "2rem" }}>
        <Block width="60px" height={60} style={{ borderRadius: "50%", margin: "0 auto 1rem" }} />
        <Block width="60%" height={32} style={{ margin: "0 auto 0.75rem" }} />
        <Block width="40%" height={16} style={{ margin: "0 auto" }} />
      </div>
      {[1, 2, 3].map(i => (
        <div key={i} style={{ background: "#111", border: "1px solid #1e1e1e", borderRadius: 20, padding: "1.5rem", marginBottom: "1rem" }}>
          <Block width="30%" height={12} style={{ marginBottom: "0.75rem" }} />
          <Block width="50%" height={20} style={{ marginBottom: "0.5rem" }} />
          <Block width="70%" height={14} style={{ marginBottom: "1rem" }} />
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            {["80px", "100px", "90px", "110px", "85px"].map((w, j) => (
              <Block key={j} width={w} height={32} style={{ borderRadius: 999 }} />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

export function MealPlanSkeleton() {
  return (
    <div style={{ maxWidth: 620, margin: "0 auto", padding: "2rem 1.25rem" }}>
      <div style={{ textAlign: "center", marginBottom: "2rem" }}>
        <Block width="60px" height={60} style={{ borderRadius: "50%", margin: "0 auto 1rem" }} />
        <Block width="50%" height={28} style={{ margin: "0 auto 0.5rem" }} />
        <Block width="35%" height={14} style={{ margin: "0 auto" }} />
      </div>
      {/* Summary bar */}
      <div style={{ background: "#111", border: "1px solid #1e1e1e", borderRadius: 16, padding: "1rem", marginBottom: "1rem" }}>
        <Block width="40%" height={14} style={{ marginBottom: "0.5rem" }} />
        <Block width="25%" height={28} />
      </div>
      {/* Day cards */}
      {[1, 2, 3, 4].map(i => (
        <div key={i} style={{ background: "#111", border: "1px solid #1e1e1e", borderRadius: 20, padding: "1.25rem", marginBottom: "0.75rem" }}>
          <Block width="20%" height={12} style={{ marginBottom: "1rem" }} />
          {[1, 2, 3].map(j => (
            <div key={j} style={{ display: "flex", gap: "0.75rem", alignItems: "center", padding: "0.6rem 0", borderBottom: "1px solid #161616" }}>
              <Block width="28px" height={28} style={{ borderRadius: "50%", flexShrink: 0 }} />
              <Block width="55%" height={14} />
              <Block width="15%" height={14} style={{ marginLeft: "auto" }} />
              <Block width="28px" height={24} style={{ borderRadius: 6 }} />
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}

export function ChatSkeleton() {
  return (
    <div style={{ maxWidth: 620, margin: "0 auto", padding: "1.5rem 1.25rem" }}>
      <Block width="30%" height={28} style={{ marginBottom: "0.5rem" }} />
      <Block width="55%" height={14} style={{ marginBottom: "1.5rem" }} />
      {/* Suggestion chips */}
      <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", marginBottom: "1.25rem" }}>
        {["90px", "130px", "100px", "115px", "95px"].map((w, i) => (
          <Block key={i} width={w} height={30} style={{ borderRadius: 999 }} />
        ))}
      </div>
      {/* Messages */}
      <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
        {[
          { width: "70%", right: false, height: 70 },
          { width: "50%", right: true,  height: 44 },
          { width: "80%", right: false, height: 90 },
          { width: "40%", right: true,  height: 44 },
        ].map((m, i) => (
          <div key={i} style={{ display: "flex", justifyContent: m.right ? "flex-end" : "flex-start", gap: "0.5rem", alignItems: "flex-start" }}>
            {!m.right && <Block width="30px" height={30} style={{ borderRadius: "50%", flexShrink: 0 }} />}
            <Block width={m.width} height={m.height} style={{ borderRadius: m.right ? "18px 18px 4px 18px" : "18px 18px 18px 4px" }} />
          </div>
        ))}
      </div>
      {/* Input bar */}
      <div style={{ marginTop: "1.5rem", background: "#111", border: "1px solid #1e1e1e", borderRadius: 16, padding: "0.75rem 1rem", display: "flex", gap: "0.5rem" }}>
        <Block width="100%" height={36} style={{ borderRadius: 8 }} />
        <Block width="40px" height={40} style={{ borderRadius: 12, flexShrink: 0 }} />
      </div>
    </div>
  )
}

export function NutritionSkeleton() {
  return (
    <div style={{ maxWidth: 620, margin: "0 auto", padding: "1.5rem 1.25rem" }}>
      <Block width="40%" height={28} style={{ marginBottom: "0.5rem" }} />
      <Block width="60%" height={14} style={{ marginBottom: "1.5rem" }} />
      {/* Weekly chart area */}
      <div style={{ background: "#111", border: "1px solid #1e1e1e", borderRadius: 20, padding: "1.5rem", marginBottom: "1rem" }}>
        <Block width="30%" height={12} style={{ marginBottom: "0.5rem" }} />
        <Block width="50%" height={20} style={{ marginBottom: "1.25rem" }} />
        <Block width="100%" height={140} style={{ borderRadius: 12, marginBottom: "1rem" }} />
        <Block width="100%" height={140} style={{ borderRadius: 12 }} />
      </div>
      {/* Day selector */}
      <div style={{ display: "flex", gap: "0.4rem", marginBottom: "1.25rem" }}>
        {["48px", "52px", "44px", "56px", "50px", "48px", "52px"].map((w, i) => (
          <Block key={i} width={w} height={34} style={{ borderRadius: 10 }} />
        ))}
      </div>
      {/* Meal cards */}
      {[1, 2, 3].map(i => (
        <div key={i} style={{ background: "#111", border: "1px solid #1e1e1e", borderRadius: 20, padding: "1.25rem", marginBottom: "0.75rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "1rem" }}>
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "0.4rem" }}>
              <Block width="20%" height={10} />
              <Block width="60%" height={18} />
            </div>
            <Block width="50px" height={44} style={{ borderRadius: 10 }} />
          </div>
          {/* Macro pills */}
          <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", marginBottom: "1rem" }}>
            {["60px", "60px", "55px", "60px", "65px", "70px"].map((w, j) => (
              <Block key={j} width={w} height={44} style={{ borderRadius: 8 }} />
            ))}
          </div>
          {/* Charts */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            <Block width="100%" height={130} style={{ borderRadius: 12 }} />
            <Block width="100%" height={130} style={{ borderRadius: 12 }} />
          </div>
        </div>
      ))}
    </div>
  )
}