import { useState, Suspense } from "react"
import UserProfileForm from "./components/UserProfileForm"
import MealPlanDisplay from "./components/MealPlanDisplay"
import CookingChat from "./components/CookingChat"
import CalorieCalculator from "./components/CalorieCalculator"
import NutritionCharts from "./components/NutritionCharts"
import { MealPlanSkeleton, ChatSkeleton, NutritionSkeleton } from "./components/Skeletons"
import { generateMealPlan } from "./services/MealPlanService"

const gold = "#d4a853"
const cardBg = "#111111"
const cardBorder = "#1e1e1e"

const tabs = [
  { id: "plan",      label: "🍱", full: "Meal Plan" },
  { id: "nutrition", label: "📊", full: "Nutrition" },
  { id: "chat",      label: "👨‍🍳", full: "Ask Chef" },
  { id: "calories",  label: "🔥", full: "Calories" },
]

export default function App() {
  const [formData, setFormData]   = useState(null)
  const [mealPlan, setMealPlan]   = useState(null)
  const [loading, setLoading]     = useState(false)
  const [error, setError]         = useState(null)
  const [activeTab, setActiveTab] = useState("plan")

  async function handleFormSubmit(data) {
    setFormData(data)
    setLoading(true)
    setError(null)
    try {
      const plan = await generateMealPlan(data)
      setMealPlan(plan)
      setActiveTab("plan")
    } catch (err) {
      setError(err.message === "Failed to fetch"
        ? "Network error — check your internet connection."
        : err.message || "Something went wrong. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  function handleReset() {
    setFormData(null)
    setMealPlan(null)
    setError(null)
    setActiveTab("plan")
  }

  // ── Loading screen ──────────────────────────────────────
  if (loading) return (
    <div style={{ minHeight: "100vh", background: "#0a0a0a", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "1.25rem", fontFamily: "'DM Sans', sans-serif" }}>
      <div style={{ position: "relative" }}>
        <div style={{ fontSize: "4rem" }}>🍱</div>
        <div style={{ position: "absolute", inset: -8, borderRadius: "50%", border: `2px solid ${gold}`, borderTopColor: "transparent", animation: "spin 1s linear infinite" }} />
      </div>
      <div style={{ textAlign: "center" }}>
        <p style={{ color: gold, fontWeight: 700, fontSize: "1.1rem", fontFamily: "'Playfair Display', serif" }}>
          Building your plan...
        </p>
        <p style={{ color: "#444", fontSize: "0.82rem", marginTop: "0.35rem" }}>
          Claude is crafting meals around your profile
        </p>
      </div>
      <div style={{ display: "flex", gap: "0.4rem" }}>
        {[0,1,2].map(i => (
          <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: gold, animation: `bounce 1.2s ease ${i * 0.2}s infinite` }} />
        ))}
      </div>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg) } }
        @keyframes bounce { 0%,80%,100%{transform:translateY(0)} 40%{transform:translateY(-8px)} }
      `}</style>
    </div>
  )

  // ── Error screen ────────────────────────────────────────
  if (error) return (
    <div style={{ minHeight: "100vh", background: "#0a0a0a", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "1rem", padding: "2rem", fontFamily: "'DM Sans', sans-serif" }}>
      <div style={{ fontSize: "3rem" }}>⚠️</div>
      <p style={{ color: "#ef4444", fontWeight: 700, textAlign: "center", maxWidth: 360, lineHeight: 1.5 }}>{error}</p>
      <button onClick={handleReset} style={{ padding: "0.75rem 1.5rem", borderRadius: 12, border: "1px solid #2a2a2a", background: "none", color: "#666", cursor: "pointer", fontSize: "0.9rem" }}>
        ← Try again
      </button>
    </div>
  )

  // ── Onboarding form ─────────────────────────────────────
  if (!mealPlan) return (
    <div style={{ minHeight: "100vh", background: "#0a0a0a" }}>
      {/* Prepwise wordmark */}
      <div style={{ textAlign: "center", paddingTop: "1.5rem" }}>
        <span style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.1rem", color: gold, letterSpacing: "0.08em" }}>
          PREPWISE
        </span>
      </div>
      <UserProfileForm onSubmit={handleFormSubmit} />
    </div>
  )

  // ── Main dashboard ──────────────────────────────────────
  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0a", fontFamily: "'DM Sans', sans-serif" }}>

      {/* Sticky header */}
      <div style={{ position: "sticky", top: 0, zIndex: 50, background: "rgba(10,10,10,0.96)", backdropFilter: "blur(16px)", borderBottom: `1px solid ${cardBorder}` }}>
        <div style={{ maxWidth: 620, margin: "0 auto", padding: "0.75rem 1.25rem", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          {/* Wordmark */}
          <span style={{ fontFamily: "'Playfair Display', serif", fontSize: "1rem", color: gold, letterSpacing: "0.08em" }}>
            PREPWISE
          </span>

          {/* Tabs */}
          <div style={{ display: "flex", gap: "0.25rem", background: cardBg, border: `1px solid ${cardBorder}`, borderRadius: 12, padding: "0.3rem" }}>
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                title={tab.full}
                style={{
                  padding: "0.45rem 0.75rem", borderRadius: 8, border: "none",
                  background: activeTab === tab.id ? "rgba(212,168,83,0.15)" : "transparent",
                  color: activeTab === tab.id ? gold : "#444",
                  fontSize: "0.85rem", cursor: "pointer", transition: "all 0.15s",
                  borderBottom: activeTab === tab.id ? `2px solid ${gold}` : "2px solid transparent",
                }}
              >
                <span>{tab.label}</span>
                <span style={{ display: window.innerWidth > 480 ? "inline" : "none", marginLeft: "0.3rem", fontSize: "0.75rem", fontWeight: 600 }}>
                  {tab.full}
                </span>
              </button>
            ))}
          </div>

          {/* Reset */}
          <button
            onClick={handleReset}
            title="Start over"
            style={{ background: "none", border: "1px solid #1e1e1e", borderRadius: 8, color: "#444", padding: "0.4rem 0.6rem", cursor: "pointer", fontSize: "0.8rem" }}
          >
            ↺
          </button>
        </div>
      </div>

      {/* Tab content with skeleton fallbacks */}
      {activeTab === "plan" && (
        <Suspense fallback={<MealPlanSkeleton />}>
          <MealPlanDisplay plan={mealPlan} profile={formData} onReset={handleReset} />
        </Suspense>
      )}
      {activeTab === "nutrition" && (
        <Suspense fallback={<NutritionSkeleton />}>
          <NutritionCharts mealPlan={mealPlan} profile={formData} />
        </Suspense>
      )}
      {activeTab === "chat" && (
        <Suspense fallback={<ChatSkeleton />}>
          <CookingChat profile={formData} mealPlan={mealPlan} />
        </Suspense>
      )}
      {activeTab === "calories" && (
        <Suspense fallback={<MealPlanSkeleton />}>
          <CalorieCalculator profile={formData} mealPlan={mealPlan} />
        </Suspense>
      )}
    </div>
  )
}