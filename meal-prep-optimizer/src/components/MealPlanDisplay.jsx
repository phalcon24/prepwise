import { useState, useCallback } from "react"
import { callClaude } from "../services/api"

// 🎓 We use Unsplash Source for free food images.
// The searchQuery Claude generates becomes our image search term.
// No API key needed — Unsplash Source is a free public endpoint.
function FoodImage({ query, name }) {
  const [errored, setErrored] = useState(false)
  const url = `https://source.unsplash.com/400x300/?${encodeURIComponent(query || name + " food")}`

  if (errored) {
    return (
      <div style={{ width: "100%", height: 180, background: "#1e293b", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2.5rem" }}>
        🍽️
      </div>
    )
  }

  return (
    <img
      src={url}
      alt={name}
      onError={() => setErrored(true)}
      style={{ width: "100%", height: 180, objectFit: "cover", borderRadius: 12, display: "block" }}
    />
  )
}

// Modal that shows full meal details — ingredients + instructions
function MealModal({ meal, mealType, onClose }) {
  if (!meal) return null
  return (
    <div
      onClick={onClose}
      style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{ background: "#1e293b", borderRadius: 20, maxWidth: 500, width: "100%", maxHeight: "85vh", overflowY: "auto", padding: "1.5rem" }}
      >
        {/* Image */}
        <FoodImage query={meal.searchQuery} name={meal.name} />

        {/* Header */}
        <div style={{ margin: "1rem 0 0.25rem" }}>
          <span style={{ color: "#64748b", fontSize: "0.75rem", textTransform: "capitalize" }}>{mealType}</span>
          <h2 style={{ color: "white", fontWeight: 900, fontSize: "1.3rem", margin: "0.25rem 0" }}>{meal.name}</h2>
          <div style={{ display: "flex", gap: "1rem", color: "#64748b", fontSize: "0.8rem" }}>
            <span>🔥 {meal.calories} cal</span>
            <span>⏱ {meal.prepTime}</span>
          </div>
        </div>

        <hr style={{ border: "none", borderTop: "1px solid #334155", margin: "1rem 0" }} />

        {/* Ingredients */}
        {meal.ingredients?.length > 0 && (
          <div style={{ marginBottom: "1.25rem" }}>
            <div style={{ color: "#10b981", fontWeight: 700, fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "0.75rem" }}>
              🛒 Ingredients
            </div>
            {meal.ingredients.map((ing, i) => (
              <div key={i} style={{ color: "#cbd5e1", fontSize: "0.9rem", padding: "0.3rem 0", borderBottom: "1px solid #0f172a" }}>
                · {ing}
              </div>
            ))}
          </div>
        )}

        {/* Instructions */}
        {meal.instructions?.length > 0 && (
          <div style={{ marginBottom: "1.25rem" }}>
            <div style={{ color: "#10b981", fontWeight: 700, fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "0.75rem" }}>
              👨‍🍳 Instructions
            </div>
            {meal.instructions.map((step, i) => (
              <div key={i} style={{ display: "flex", gap: "0.75rem", marginBottom: "0.75rem", alignItems: "flex-start" }}>
                <span style={{ background: "#10b981", color: "white", borderRadius: "50%", width: 24, height: 24, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.75rem", fontWeight: 700, flexShrink: 0 }}>
                  {i + 1}
                </span>
                <span style={{ color: "#cbd5e1", fontSize: "0.9rem", lineHeight: 1.5 }}>
                  {step.replace(/^Step \d+:\s*/i, "")}
                </span>
              </div>
            ))}
          </div>
        )}

        <button
          onClick={onClose}
          style={{ width: "100%", padding: "0.85rem", borderRadius: 12, border: "none", background: "#334155", color: "white", fontWeight: 700, cursor: "pointer" }}
        >
          Close
        </button>
      </div>
    </div>
  )
}

const S = {
  container: { maxWidth: 600, margin: "0 auto", padding: "2rem 1rem" },
  header: { textAlign: "center", marginBottom: "1.5rem" },
  title: { fontSize: "1.8rem", fontWeight: 900, color: "white", margin: "0.5rem 0" },
  meta: { color: "#64748b", fontSize: "0.8rem" },
  tip: { background: "#1e3a2f", border: "1px solid #10b981", borderRadius: 12, padding: "0.75rem 1rem", color: "#6ee7b7", fontSize: "0.9rem", marginBottom: "1rem" },
  cost: { background: "#1e293b", borderRadius: 12, padding: "0.75rem 1rem", color: "#94a3b8", fontSize: "0.9rem", marginBottom: "1.5rem", textAlign: "center" },
  dayCard: { background: "#1e293b", borderRadius: 16, padding: "1.25rem", marginBottom: "1rem" },
  dayLabel: { color: "#10b981", fontWeight: 700, fontSize: "0.8rem", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "0.75rem" },
  mealRow: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.5rem 0", borderBottom: "1px solid #0f172a", cursor: "pointer" },
  mealType: { color: "#64748b", fontSize: "0.8rem", textTransform: "capitalize", width: 75 },
  mealName: { color: "#e2e8f0", fontSize: "0.9rem", flex: 1 },
  mealMeta: { color: "#475569", fontSize: "0.75rem", textAlign: "right" },
  swapBtn: { background: "none", border: "1px solid #334155", borderRadius: 6, color: "#64748b", fontSize: "0.7rem", cursor: "pointer", padding: "0.2rem 0.5rem", marginLeft: "0.5rem" },
  sectionTitle: { color: "white", fontWeight: 700, fontSize: "1rem", marginBottom: "0.75rem", marginTop: "1.5rem" },
  groceryGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginBottom: "1.5rem" },
  groceryCard: { background: "#1e293b", borderRadius: 12, padding: "1rem" },
  groceryCategory: { color: "#10b981", fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", marginBottom: "0.5rem" },
  groceryItem: { color: "#94a3b8", fontSize: "0.85rem", marginBottom: "0.25rem" },
  btnRow: { display: "flex", gap: "0.75rem", marginTop: "1rem" },
  pdfBtn: { flex: 1, padding: "0.85rem", borderRadius: 16, border: "none", background: "#10b981", color: "white", fontWeight: 700, fontSize: "0.95rem", cursor: "pointer" },
  resetBtn: { flex: 1, padding: "0.85rem", borderRadius: 16, border: "1px solid #334155", background: "none", color: "#64748b", fontSize: "0.95rem", cursor: "pointer" },
}

export default function MealPlanDisplay({ plan, profile, onReset }) {
  const [currentPlan, setCurrentPlan] = useState(plan)
  const [swapping, setSwapping] = useState(null)
  const [modal, setModal] = useState(null) // { meal, mealType }
  const [expandedDay, setExpandedDay] = useState(null)

  const swapMeal = useCallback(async (e, day, mealType) => {
    e.stopPropagation() // don't open modal when clicking swap
    const key = `${day}-${mealType}`
    setSwapping(key)
    try {
      const data = await callClaude({
        max_tokens: 400,
        messages: [{
          role: "user",
          content: `Suggest ONE alternative ${mealType} for:
- Proteins: ${profile.proteins?.join(", ")}
- Cuisine: ${profile.cuisine}
- Skill: ${profile.skillLevel}
- Dietary: ${profile.dietaryRestrictions?.join(", ") || "none"}
- Allergies: ${profile.allergies || "none"}
Currently: ${currentPlan.weeklyPlan.find(d => d.day === day)?.meals[mealType]?.name}
Respond ONLY with JSON: { "name": "...", "calories": 0, "prepTime": "... min", "searchQuery": "... food photography", "ingredients": ["..."], "instructions": ["Step 1: ..."] }`
        }]
      })
      const newMeal = JSON.parse(data.content[0].text)
      setCurrentPlan(prev => ({
        ...prev,
        weeklyPlan: prev.weeklyPlan.map(d =>
          d.day === day ? { ...d, meals: { ...d.meals, [mealType]: newMeal } } : d
        )
      }))
    } catch {
      alert("Swap failed. Try again.")
    } finally {
      setSwapping(null)
    }
  }, [currentPlan, profile])

  const downloadPDF = useCallback(() => {
    const win = window.open("", "_blank")
    if (!win) { alert("Popup blocked — please allow popups to save as PDF."); return }
    win.document.write(`
      <html><head><title>My Meal Plan</title>
      <style>
        body { font-family: sans-serif; padding: 2rem; color: #1e293b; }
        h1 { color: #10b981; } h2 { border-bottom: 2px solid #10b981; padding-bottom: 0.5rem; margin-top: 2rem; }
        table { width: 100%; border-collapse: collapse; margin: 1rem 0; }
        th { background: #f1f5f9; padding: 0.5rem; text-align: left; }
        td { padding: 0.5rem; border-bottom: 1px solid #e2e8f0; vertical-align: top; }
        .tip { background: #f0fdf4; border: 1px solid #10b981; padding: 1rem; border-radius: 8px; }
        .step { margin: 0.3rem 0; } ul { columns: 2; }
      </style></head><body>
      <h1>🍱 My Weekly Meal Plan</h1>
      <div class="tip">💡 ${currentPlan.prepTip || ""}</div>
      <p><strong>Estimated Cost:</strong> ${currentPlan.estimatedCost || "N/A"}</p>
      <h2>Weekly Plan</h2>
      <table>
        <tr><th>Day</th><th>Breakfast</th><th>Lunch</th><th>Dinner</th></tr>
        ${currentPlan.weeklyPlan?.map(d => `
          <tr>
            <td><strong>${d.day}</strong></td>
            ${["breakfast","lunch","dinner"].map(type => `
              <td>
                <strong>${d.meals[type]?.name}</strong><br/>
                ${d.meals[type]?.calories} cal · ${d.meals[type]?.prepTime}<br/>
                <em>Ingredients:</em> ${d.meals[type]?.ingredients?.join(", ")}<br/>
                ${d.meals[type]?.instructions?.map((s,i) => `<div class="step">${i+1}. ${s.replace(/^Step \d+:\s*/i,"")}</div>`).join("")}
              </td>`).join("")}
          </tr>`).join("")}
      </table>
      <h2>🛒 Grocery List</h2>
      ${Object.entries(currentPlan.groceryList || {}).map(([cat, items]) => `
        <h3>${cat}</h3><ul>${items.map(i => `<li>${i}</li>`).join("")}</ul>
      `).join("")}
      </body></html>
    `)
    win.document.close()
    win.print()
  }, [currentPlan])

  return (
    <div style={S.container}>

      {/* Modal */}
      {modal && (
        <MealModal
          meal={modal.meal}
          mealType={modal.mealType}
          onClose={() => setModal(null)}
        />
      )}

      <div style={S.header}>
        <div style={{ fontSize: "3rem" }}>🍱</div>
        <h1 style={S.title}>Your Weekly Plan</h1>
        <p style={S.meta}>Tap any meal to see ingredients & instructions</p>
      </div>

      {currentPlan.prepTip && <div style={S.tip}>💡 {currentPlan.prepTip}</div>}
      {currentPlan.estimatedCost && (
        <div style={S.cost}>
          💰 Estimated weekly cost: <strong style={{ color: "#10b981" }}>{currentPlan.estimatedCost}</strong>
        </div>
      )}

      {/* Daily meals */}
      {currentPlan.weeklyPlan?.map(day => (
        <div key={day.day} style={S.dayCard}>
          <div
            style={{ ...S.dayLabel, cursor: "pointer", display: "flex", justifyContent: "space-between" }}
            onClick={() => setExpandedDay(expandedDay === day.day ? null : day.day)}
          >
            <span>{day.day}</span>
            <span style={{ color: "#475569" }}>{expandedDay === day.day ? "▲" : "▼"}</span>
          </div>

          {/* Compact meal rows */}
          {Object.entries(day.meals).map(([type, meal]) => {
            const key = `${day.day}-${type}`
            const isSwapping = swapping === key
            return (
              <div key={type} style={S.mealRow} onClick={() => setModal({ meal, mealType: type })}>
                <span style={S.mealType}>{type}</span>
                <span style={S.mealName}>
                  {meal.name}
                  {isSwapping && <span style={{ color: "#f59e0b", fontSize: "0.75rem", marginLeft: 6 }}>swapping...</span>}
                </span>
                <span style={S.mealMeta}>{meal.calories} cal<br />{meal.prepTime}</span>
                <button style={S.swapBtn} onClick={e => swapMeal(e, day.day, type)} disabled={!!swapping} title="Swap meal">🔄</button>
              </div>
            )
          })}

          {/* Expanded: show image strip for this day */}
          {expandedDay === day.day && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.5rem", marginTop: "1rem" }}>
              {Object.entries(day.meals).map(([type, meal]) => (
                <div key={type} style={{ cursor: "pointer" }} onClick={() => setModal({ meal, mealType: type })}>
                  <FoodImage query={meal.searchQuery} name={meal.name} />
                  <div style={{ color: "#64748b", fontSize: "0.7rem", textAlign: "center", marginTop: "0.25rem", textTransform: "capitalize" }}>{type}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}

      {/* Grocery list */}
      <div style={S.sectionTitle}>🛒 Grocery List</div>
      <div style={S.groceryGrid}>
        {Object.entries(currentPlan.groceryList || {}).map(([category, items]) => (
          <div key={category} style={S.groceryCard}>
            <div style={S.groceryCategory}>{category}</div>
            {items.map(item => <div key={item} style={S.groceryItem}>· {item}</div>)}
          </div>
        ))}
      </div>

      <div style={S.btnRow}>
        <button onClick={downloadPDF} style={S.pdfBtn}>⬇️ Save as PDF</button>
        <button onClick={onReset} style={S.resetBtn}>← Start Over</button>
      </div>
    </div>
  )
}