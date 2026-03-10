import { useState, useCallback, useEffect } from "react"
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from "recharts"
import { callClaude } from "../services/api"

// 🎓 Recharts is a React charting library built on D3.
// Every chart is a React component — you pass data as props.
// ResponsiveContainer makes charts resize with the screen.

const gold = "#d4a853"
const goldDim = "rgba(212,168,83,0.12)"
const cardBg = "#111111"
const cardBorder = "#1e1e1e"
const textMuted = "#666"

const MACRO_COLORS = {
  protein: "#4ade80",
  carbs: "#60a5fa",
  fat: "#f97316",
  fiber: "#a78bfa",
  sugar: "#f472b6",
}

const PIE_COLORS = ["#4ade80", "#60a5fa", "#f97316"]

// Custom tooltip for bar chart
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: "#1a1a1a", border: `1px solid #2a2a2a`, borderRadius: 10, padding: "0.75rem" }}>
      <div style={{ color: "white", fontWeight: 600, fontSize: "0.85rem", marginBottom: "0.4rem" }}>{label}</div>
      {payload.map(p => (
        <div key={p.name} style={{ color: MACRO_COLORS[p.name] || gold, fontSize: "0.8rem" }}>
          {p.name}: {p.value}g
        </div>
      ))}
    </div>
  )
}

// Loading skeleton
function Skeleton({ height = 200 }) {
  return (
    <div style={{
      height, borderRadius: 12, background: "linear-gradient(90deg, #1a1a1a 25%, #222 50%, #1a1a1a 75%)",
      backgroundSize: "200% 100%",
      animation: "shimmer 1.5s infinite",
    }} />
  )
}

// Single meal nutrition card
function MealNutritionCard({ meal, mealType, nutrition, loading }) {
  const icon = { breakfast: "🌅", lunch: "☀️", dinner: "🌙", snack: "🍎", dessert: "🍰" }

  const macroData = nutrition ? [
    { name: "protein", value: nutrition.protein },
    { name: "carbs", value: nutrition.carbs },
    { name: "fat", value: nutrition.fat },
  ] : []

  const pieData = nutrition ? [
    { name: "Protein", value: nutrition.protein * 4 },   // 4 cal per gram
    { name: "Carbs", value: nutrition.carbs * 4 },       // 4 cal per gram
    { name: "Fat", value: nutrition.fat * 9 },           // 9 cal per gram
  ] : []

  const radarData = nutrition ? [
    { subject: "Protein", A: Math.min((nutrition.protein / 50) * 100, 100) },
    { subject: "Carbs", A: Math.min((nutrition.carbs / 75) * 100, 100) },
    { subject: "Fat", A: Math.min((nutrition.fat / 35) * 100, 100) },
    { subject: "Fiber", A: Math.min((nutrition.fiber / 10) * 100, 100) },
    { subject: "Vitamins", A: nutrition.vitaminScore || 60 },
  ] : []

  return (
    <div style={{ background: cardBg, border: `1px solid ${cardBorder}`, borderRadius: 20, padding: "1.25rem", marginBottom: "0.75rem", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: 0, left: 0, width: 3, height: "100%", background: gold }} />

      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1rem", paddingLeft: "0.5rem" }}>
        <div>
          <div style={{ color: textMuted, fontSize: "0.72rem", textTransform: "capitalize", letterSpacing: "0.08em" }}>
            {icon[mealType] || "🍴"} {mealType}
          </div>
          <div style={{ color: "white", fontWeight: 700, fontSize: "1rem", marginTop: "0.2rem" }}>{meal.name}</div>
        </div>
        {nutrition && (
          <div style={{ textAlign: "right" }}>
            <div style={{ color: gold, fontWeight: 900, fontSize: "1.4rem", lineHeight: 1 }}>{nutrition.calories}</div>
            <div style={{ color: textMuted, fontSize: "0.7rem" }}>calories</div>
          </div>
        )}
      </div>

      {loading && (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          <Skeleton height={24} />
          <Skeleton height={150} />
        </div>
      )}

      {nutrition && !loading && (
        <>
          {/* Macro pills */}
          <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", marginBottom: "1.25rem" }}>
            {[
              { label: "Protein", value: nutrition.protein, unit: "g", color: MACRO_COLORS.protein },
              { label: "Carbs", value: nutrition.carbs, unit: "g", color: MACRO_COLORS.carbs },
              { label: "Fat", value: nutrition.fat, unit: "g", color: MACRO_COLORS.fat },
              { label: "Fiber", value: nutrition.fiber, unit: "g", color: MACRO_COLORS.fiber },
              { label: "Sugar", value: nutrition.sugar, unit: "g", color: MACRO_COLORS.sugar },
              { label: "Sodium", value: nutrition.sodium, unit: "mg", color: "#94a3b8" },
            ].map(m => (
              <div key={m.label} style={{ background: "#1a1a1a", borderRadius: 8, padding: "0.4rem 0.65rem", textAlign: "center" }}>
                <div style={{ color: m.color, fontWeight: 700, fontSize: "0.95rem" }}>{m.value}{m.unit}</div>
                <div style={{ color: textMuted, fontSize: "0.68rem" }}>{m.label}</div>
              </div>
            ))}
          </div>

          {/* Charts row */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>

            {/* Pie — calorie split */}
            <div>
              <div style={{ color: "#888", fontSize: "0.72rem", textAlign: "center", marginBottom: "0.25rem" }}>Calorie Split</div>
              <ResponsiveContainer width="100%" height={130}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={35} outerRadius={55} paddingAngle={3} dataKey="value">
                    {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                  </Pie>
                  <Legend iconSize={8} wrapperStyle={{ fontSize: "0.7rem", color: "#888" }} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Radar — nutritional balance */}
            <div>
              <div style={{ color: "#888", fontSize: "0.72rem", textAlign: "center", marginBottom: "0.25rem" }}>Balance</div>
              <ResponsiveContainer width="100%" height={130}>
                <RadarChart data={radarData} cx="50%" cy="50%" outerRadius={45}>
                  <PolarGrid stroke="#2a2a2a" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: "#666", fontSize: 9 }} />
                  <Radar dataKey="A" stroke={gold} fill={gold} fillOpacity={0.2} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Health score */}
          {nutrition.healthScore && (
            <div style={{ marginTop: "1rem", background: "#1a1a1a", borderRadius: 12, padding: "0.75rem 1rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ color: "#888", fontSize: "0.75rem" }}>Health Score</div>
                <div style={{ color: "white", fontSize: "0.8rem", marginTop: "0.2rem" }}>{nutrition.healthNote}</div>
              </div>
              <div style={{
                width: 44, height: 44, borderRadius: "50%",
                background: nutrition.healthScore >= 80 ? "rgba(74,222,128,0.15)" : nutrition.healthScore >= 60 ? goldDim : "rgba(248,113,113,0.15)",
                border: `2px solid ${nutrition.healthScore >= 80 ? "#4ade80" : nutrition.healthScore >= 60 ? gold : "#f87171"}`,
                display: "flex", alignItems: "center", justifyContent: "center",
                color: nutrition.healthScore >= 80 ? "#4ade80" : nutrition.healthScore >= 60 ? gold : "#f87171",
                fontWeight: 900, fontSize: "0.9rem",
              }}>
                {nutrition.healthScore}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

// Weekly summary bar chart
function WeeklySummaryChart({ weeklyNutrition }) {
  const data = Object.entries(weeklyNutrition).map(([day, meals]) => ({
    day: day.slice(0, 3),
    calories: Object.values(meals).reduce((s, m) => s + (m?.calories || 0), 0),
    protein: Object.values(meals).reduce((s, m) => s + (m?.protein || 0), 0),
    carbs: Object.values(meals).reduce((s, m) => s + (m?.carbs || 0), 0),
    fat: Object.values(meals).reduce((s, m) => s + (m?.fat || 0), 0),
  }))

  return (
    <div style={{ background: cardBg, border: `1px solid ${cardBorder}`, borderRadius: 20, padding: "1.5rem", marginBottom: "1rem" }}>
      <div style={{ color: gold, fontSize: "0.72rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "0.25rem" }}>Weekly Overview</div>
      <div style={{ color: "white", fontWeight: 700, fontSize: "1rem", marginBottom: "1.25rem" }}>Calories & Macros by Day</div>

      {/* Calorie bar */}
      <div style={{ color: "#888", fontSize: "0.75rem", marginBottom: "0.5rem" }}>Daily Calories</div>
      <ResponsiveContainer width="100%" height={140}>
        <BarChart data={data} barSize={28}>
          <XAxis dataKey="day" tick={{ fill: "#666", fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis hide />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
          <Bar dataKey="calories" fill={gold} radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>

      {/* Macro stacked bar */}
      <div style={{ color: "#888", fontSize: "0.75rem", margin: "1rem 0 0.5rem" }}>Daily Macros (g)</div>
      <ResponsiveContainer width="100%" height={140}>
        <BarChart data={data} barSize={28}>
          <XAxis dataKey="day" tick={{ fill: "#666", fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis hide />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
          <Bar dataKey="protein" stackId="a" fill={MACRO_COLORS.protein} radius={[0, 0, 0, 0]} />
          <Bar dataKey="carbs" stackId="a" fill={MACRO_COLORS.carbs} />
          <Bar dataKey="fat" stackId="a" fill={MACRO_COLORS.fat} radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>

      {/* Legend */}
      <div style={{ display: "flex", gap: "1rem", justifyContent: "center", marginTop: "0.75rem" }}>
        {[["Protein", MACRO_COLORS.protein], ["Carbs", MACRO_COLORS.carbs], ["Fat", MACRO_COLORS.fat]].map(([label, color]) => (
          <div key={label} style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
            <div style={{ width: 10, height: 10, borderRadius: 2, background: color }} />
            <span style={{ color: "#888", fontSize: "0.75rem" }}>{label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function NutritionCharts({ mealPlan, profile }) {
  // 🎓 This state stores nutrition data keyed by "Day-mealType"
  // e.g. { "Monday-breakfast": { calories: 350, protein: 20, ... } }
  const [nutritionData, setNutritionData] = useState({})
  const [loadingKeys, setLoadingKeys] = useState(new Set())
  const [selectedDay, setSelectedDay] = useState(null)
  const [fetchedDays, setFetchedDays] = useState(new Set())
  const [fetchError, setFetchError] = useState(null)

  const days = mealPlan?.weeklyPlan || []

  // Set first day as default
  useEffect(() => {
    if (days.length > 0 && !selectedDay) {
      setSelectedDay(days[0].day)
    }
  }, [days])

  // Fetch nutrition for all meals in a day at once
  // 🎓 We batch all meals in one API call to save cost + time
  const fetchDayNutrition = useCallback(async (dayObj) => {
    if (fetchedDays.has(dayObj.day)) return
    const mealEntries = Object.entries(dayObj.meals)
    const keys = mealEntries.map(([type]) => `${dayObj.day}-${type}`)

    setLoadingKeys(prev => new Set([...prev, ...keys]))

    try {
      const mealList = mealEntries.map(([type, meal]) =>
        `${type}: "${meal.name}" (ingredients: ${meal.ingredients?.slice(0, 5).join(", ") || "standard recipe"})`
      ).join("\n")

      const data = await callClaude({
        max_tokens: 1000,
        messages: [{
          role: "user",
          content: `Analyze the nutrition for these meals for ${profile?.servings || 1} serving(s).

${mealList}

Respond ONLY with valid JSON — no markdown:
{
  ${mealEntries.map(([type]) => `"${type}": {
    "calories": 0,
    "protein": 0,
    "carbs": 0,
    "fat": 0,
    "fiber": 0,
    "sugar": 0,
    "sodium": 0,
    "healthScore": 0,
    "healthNote": "one short sentence",
    "vitaminScore": 0
  }`).join(",\n  ")}
}`
        }]
      })

      const raw = data.content[0].text
      const parsed = JSON.parse(raw)

      // Store each meal's nutrition under its key
      const newEntries = {}
      mealEntries.forEach(([type]) => {
        if (parsed[type]) {
          newEntries[`${dayObj.day}-${type}`] = parsed[type]
        }
      })

      setNutritionData(prev => ({ ...prev, ...newEntries }))
      setFetchedDays(prev => new Set([...prev, dayObj.day]))
    } catch (err) {
      console.error("Nutrition fetch failed:", err)
      setFetchError("Failed to analyze nutrition. Please try again.")
    } finally {
      setLoadingKeys(prev => {
        const next = new Set(prev)
        keys.forEach(k => next.delete(k))
        return next
      })
    }
  }, [fetchedDays, profile])

  // Auto-fetch when day is selected
  useEffect(() => {
    if (!selectedDay) return
    const dayObj = days.find(d => d.day === selectedDay)
    if (dayObj) fetchDayNutrition(dayObj)
  }, [selectedDay, days, fetchDayNutrition])

  // Build weekly nutrition summary from fetched data
  const weeklyNutrition = {}
  days.forEach(day => {
    weeklyNutrition[day.day] = {}
    Object.keys(day.meals).forEach(type => {
      weeklyNutrition[day.day][type] = nutritionData[`${day.day}-${type}`] || null
    })
  })

  const hasWeeklyData = Object.values(weeklyNutrition).some(day =>
    Object.values(day).some(m => m !== null)
  )

  const selectedDayObj = days.find(d => d.day === selectedDay)

  // Weekly averages
  const allFetched = Object.values(nutritionData)
  const avgCalories = allFetched.length
    ? Math.round(allFetched.reduce((s, m) => s + m.calories, 0) / allFetched.length)
    : null

  return (
    <div style={{ maxWidth: 620, margin: "0 auto", padding: "1.5rem 1.25rem 4rem" }}>

      <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.5rem", marginBottom: "0.25rem" }}>
        Nutrition Breakdown
      </h2>
      <p style={{ color: "#555", fontSize: "0.82rem", marginBottom: "1.5rem" }}>
        AI-analyzed macros and health scores for every meal
      </p>

      {/* Error banner */}
      {fetchError && (
        <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid #ef4444", borderRadius: 12, padding: "0.75rem 1rem", marginBottom: "1rem", color: "#f87171", fontSize: "0.85rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span>{fetchError}</span>
          <button onClick={() => setFetchError(null)} style={{ background: "none", border: "none", color: "#f87171", cursor: "pointer", fontSize: "1rem" }}>✕</button>
        </div>
      )}

      {/* Weekly summary — show if data exists */}
      {hasWeeklyData && <WeeklySummaryChart weeklyNutrition={weeklyNutrition} />}

      {/* Avg calories pill */}
      {avgCalories && (
        <div style={{ background: goldDim, border: `1px solid ${gold}`, borderRadius: 12, padding: "0.75rem 1rem", marginBottom: "1rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ color: "#888", fontSize: "0.82rem" }}>Avg calories per meal (analyzed so far)</span>
          <span style={{ color: gold, fontWeight: 700 }}>{avgCalories} cal</span>
        </div>
      )}

      {/* Day selector */}
      <div style={{ display: "flex", gap: "0.4rem", overflowX: "auto", paddingBottom: "0.25rem", marginBottom: "1.25rem" }}>
        {days.map(day => {
          const isFetched = fetchedDays.has(day.day)
          return (
            <button
              key={day.day}
              onClick={() => setSelectedDay(day.day)}
              style={{
                padding: "0.5rem 0.9rem", borderRadius: 10, border: `1px solid ${selectedDay === day.day ? gold : "#2a2a2a"}`,
                background: selectedDay === day.day ? goldDim : "transparent",
                color: selectedDay === day.day ? gold : isFetched ? "#888" : "#444",
                fontSize: "0.78rem", fontWeight: 600, cursor: "pointer",
                whiteSpace: "nowrap", flexShrink: 0, transition: "all 0.15s",
                position: "relative",
              }}
            >
              {day.day.slice(0, 3)}
              {isFetched && <span style={{ position: "absolute", top: 3, right: 3, width: 5, height: 5, borderRadius: "50%", background: "#4ade80" }} />}
            </button>
          )
        })}
      </div>

      {/* Meal cards for selected day */}
      {selectedDayObj && Object.entries(selectedDayObj.meals).map(([type, meal]) => {
        const key = `${selectedDay}-${type}`
        return (
          <MealNutritionCard
            key={key}
            meal={meal}
            mealType={type}
            nutrition={nutritionData[key] || null}
            loading={loadingKeys.has(key)}
          />
        )
      })}

      {/* Fetch all button */}
      {days.length > fetchedDays.size && (
        <button
          onClick={() => days.forEach(d => fetchDayNutrition(d))}
          style={{ width: "100%", padding: "1rem", borderRadius: 16, border: `1px solid #2a2a2a`, background: "transparent", color: "#666", fontSize: "0.9rem", cursor: "pointer", marginTop: "0.5rem" }}
        >
          📊 Analyze full week ({days.length - fetchedDays.size} days remaining)
        </button>
      )}

      {/* Learning note */}
      <div style={{ background: "#0d1a0d", border: "1px solid #1a3a1a", borderRadius: 14, padding: "1rem", marginTop: "1.5rem" }}>
        <div style={{ color: "#4ade80", fontSize: "0.72rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "0.4rem" }}>🎓 How This Works</div>
        <div style={{ color: "#666", fontSize: "0.8rem", lineHeight: 1.6 }}>
          Nutrition is fetched <strong style={{ color: "#888" }}>on demand per day</strong> — not all at once. This saves API calls and cost. Once a day is fetched it's cached in state so it never re-fetches. The weekly chart builds automatically as you analyze each day. Green dots on the day selector show what's been analyzed.
        </div>
      </div>

      <style>{`@keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }`}</style>
    </div>
  )
}