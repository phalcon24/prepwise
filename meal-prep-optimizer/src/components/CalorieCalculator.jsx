import { useState, useCallback } from "react"

const gold = "#d4a853"
const cardBg = "#111111"
const cardBorder = "#1e1e1e"
const textMuted = "#666"

const ACTIVITY_LEVELS = [
  { value: "sedentary",   label: "Sedentary",   sub: "Little or no exercise",          multiplier: 1.2 },
  { value: "light",       label: "Light",        sub: "1–3 days/week",                  multiplier: 1.375 },
  { value: "moderate",    label: "Moderate",     sub: "3–5 days/week",                  multiplier: 1.55 },
  { value: "active",      label: "Active",       sub: "6–7 days/week",                  multiplier: 1.725 },
  { value: "very_active", label: "Very Active",  sub: "Hard exercise + physical job",   multiplier: 1.9 },
]

const GOAL_ADJUSTMENTS = {
  weight_loss:  -500,
  maintenance:  0,
  muscle_gain:  +300,
  endurance:    +200,
}

function StatCard({ label, value, unit, color = "white", sub }) {
  return (
    <div style={{ background: cardBg, border: `1px solid ${cardBorder}`, borderRadius: 16, padding: "1.25rem", textAlign: "center" }}>
      <div style={{ color: textMuted, fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "0.5rem" }}>{label}</div>
      <div style={{ color, fontWeight: 900, fontSize: "2rem", lineHeight: 1 }}>{value}</div>
      <div style={{ color: "#555", fontSize: "0.75rem", marginTop: "0.25rem" }}>{unit}</div>
      {sub && <div style={{ color: textMuted, fontSize: "0.72rem", marginTop: "0.5rem" }}>{sub}</div>}
    </div>
  )
}

export default function CalorieCalculator({ profile, mealPlan }) {
  const [age, setAge] = useState(25)
  const [sex, setSex] = useState("male")
  const [heightCm, setHeightCm] = useState(170)
  const [weightKg, setWeightKg] = useState(70)
  const [activity, setActivity] = useState("moderate")
  const [calculated, setCalculated] = useState(false)

  const goal = profile?.fitnessGoal || "maintenance"

  const calculate = useCallback(() => {
    setCalculated(true)
  }, [])

  // Mifflin-St Jeor BMR formula
  const bmr = sex === "male"
    ? 10 * weightKg + 6.25 * heightCm - 5 * age + 5
    : 10 * weightKg + 6.25 * heightCm - 5 * age - 161

  const activityObj = ACTIVITY_LEVELS.find(a => a.value === activity)
  const tdee = Math.round(bmr * (activityObj?.multiplier || 1.55))
  const adjustment = GOAL_ADJUSTMENTS[goal] ?? 0
  const targetCalories = tdee + adjustment

  const bmi = weightKg / ((heightCm / 100) ** 2)
  const bmiLabel = bmi < 18.5 ? "Underweight" : bmi < 25 ? "Normal" : bmi < 30 ? "Overweight" : "Obese"
  const bmiColor = bmi < 18.5 ? "#60a5fa" : bmi < 25 ? "#4ade80" : bmi < 30 ? gold : "#f87171"

  // Average daily calories from meal plan
  const planAvgCalories = mealPlan?.weeklyPlan?.length
    ? Math.round(
        mealPlan.weeklyPlan.reduce((total, day) =>
          total + Object.values(day.meals).reduce((s, m) => s + (m.calories || 0), 0), 0
        ) / mealPlan.weeklyPlan.length
      )
    : null

  const calorieDiff = planAvgCalories ? planAvgCalories - targetCalories : null

  return (
    <div style={{ maxWidth: 620, margin: "0 auto", padding: "1.5rem 1.25rem 4rem" }}>

      <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.5rem", marginBottom: "0.25rem" }}>
        Calorie Calculator
      </h2>
      <p style={{ color: "#555", fontSize: "0.82rem", marginBottom: "1.5rem" }}>
        Calculate your daily calorie needs using the Mifflin-St Jeor formula
      </p>

      {/* Input form */}
      <div style={{ background: cardBg, border: `1px solid ${cardBorder}`, borderRadius: 20, padding: "1.5rem", marginBottom: "1rem" }}>
        <div style={{ color: gold, fontSize: "0.7rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: "1rem" }}>Your Stats</div>

        {/* Sex */}
        <div style={{ marginBottom: "1.25rem" }}>
          <div style={{ color: "#bbb", fontSize: "0.85rem", marginBottom: "0.5rem" }}>Biological Sex</div>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            {["male", "female"].map(s => (
              <button
                key={s}
                onClick={() => setSex(s)}
                style={{
                  flex: 1, padding: "0.65rem", borderRadius: 10, border: `1px solid ${sex === s ? gold : "#2a2a2a"}`,
                  background: sex === s ? "rgba(212,168,83,0.15)" : "transparent",
                  color: sex === s ? gold : "#666", fontWeight: 600, fontSize: "0.9rem",
                  cursor: "pointer", textTransform: "capitalize",
                }}
              >
                {s === "male" ? "♂ Male" : "♀ Female"}
              </button>
            ))}
          </div>
        </div>

        {/* Age / Height / Weight */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.75rem", marginBottom: "1.25rem" }}>
          {[
            { label: "Age", unit: "yrs", value: age, min: 15, max: 90, onChange: setAge },
            { label: "Height", unit: "cm", value: heightCm, min: 140, max: 220, onChange: setHeightCm },
            { label: "Weight", unit: "kg", value: weightKg, min: 30, max: 200, onChange: setWeightKg },
          ].map(({ label, unit, value, min, max, onChange }) => (
            <div key={label}>
              <div style={{ color: "#bbb", fontSize: "0.8rem", marginBottom: "0.4rem" }}>{label}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <input
                  type="number"
                  value={value}
                  min={min}
                  max={max}
                  onChange={e => onChange(Math.min(max, Math.max(min, Number(e.target.value))))}
                  style={{
                    width: "100%", background: "#1a1a1a", border: "1px solid #2a2a2a",
                    borderRadius: 8, padding: "0.5rem 0.5rem", color: "white",
                    fontSize: "0.9rem", textAlign: "center", outline: "none",
                  }}
                />
              </div>
              <div style={{ color: "#444", fontSize: "0.7rem", marginTop: "0.2rem", textAlign: "center" }}>{unit}</div>
            </div>
          ))}
        </div>

        {/* Activity */}
        <div style={{ marginBottom: "1.25rem" }}>
          <div style={{ color: "#bbb", fontSize: "0.85rem", marginBottom: "0.5rem" }}>Activity Level</div>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
            {ACTIVITY_LEVELS.map(a => (
              <button
                key={a.value}
                onClick={() => setActivity(a.value)}
                style={{
                  padding: "0.65rem 1rem", borderRadius: 10, border: `1px solid ${activity === a.value ? gold : "#2a2a2a"}`,
                  background: activity === a.value ? "rgba(212,168,83,0.15)" : "transparent",
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  cursor: "pointer",
                }}
              >
                <span style={{ color: activity === a.value ? gold : "#bbb", fontWeight: 600, fontSize: "0.88rem" }}>{a.label}</span>
                <span style={{ color: "#555", fontSize: "0.78rem" }}>{a.sub}</span>
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={calculate}
          style={{
            width: "100%", padding: "1rem", borderRadius: 14, border: "none",
            background: `linear-gradient(135deg, ${gold}, #b8892e)`,
            color: "#0a0a0a", fontWeight: 700, fontSize: "1rem", cursor: "pointer",
          }}
        >
          Calculate My Needs
        </button>
      </div>

      {/* Results */}
      {calculated && (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginBottom: "0.75rem" }}>
            <StatCard label="BMR" value={Math.round(bmr)} unit="cal/day" sub="At complete rest" />
            <StatCard label="TDEE" value={tdee} unit="cal/day" sub="Maintenance calories" color={gold} />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginBottom: "0.75rem" }}>
            <StatCard
              label={`Target (${goal.replace("_", " ")})`}
              value={targetCalories}
              unit="cal/day"
              color="#4ade80"
              sub={adjustment !== 0 ? `${adjustment > 0 ? "+" : ""}${adjustment} cal adjustment` : "No adjustment"}
            />
            <StatCard
              label="BMI"
              value={bmi.toFixed(1)}
              unit={bmiLabel}
              color={bmiColor}
            />
          </div>

          {/* Meal plan comparison */}
          {planAvgCalories && (
            <div style={{ background: cardBg, border: `1px solid ${cardBorder}`, borderRadius: 16, padding: "1.25rem", marginBottom: "0.75rem" }}>
              <div style={{ color: gold, fontSize: "0.7rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "0.75rem" }}>
                Meal Plan vs Target
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.75rem" }}>
                <div>
                  <div style={{ color: textMuted, fontSize: "0.75rem" }}>Your plan avg</div>
                  <div style={{ color: "white", fontWeight: 700, fontSize: "1.3rem" }}>{planAvgCalories} cal</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ color: textMuted, fontSize: "0.75rem" }}>Your target</div>
                  <div style={{ color: "#4ade80", fontWeight: 700, fontSize: "1.3rem" }}>{targetCalories} cal</div>
                </div>
              </div>

              {/* Diff bar */}
              <div style={{
                padding: "0.65rem 1rem", borderRadius: 10,
                background: Math.abs(calorieDiff) <= 150 ? "rgba(74,222,128,0.1)" : "rgba(212,168,83,0.1)",
                border: `1px solid ${Math.abs(calorieDiff) <= 150 ? "#4ade80" : gold}`,
                color: Math.abs(calorieDiff) <= 150 ? "#4ade80" : gold,
                fontSize: "0.85rem", fontWeight: 600,
              }}>
                {Math.abs(calorieDiff) <= 150
                  ? "✓ Your meal plan is well-calibrated to your target!"
                  : calorieDiff > 0
                    ? `▲ Plan is ${calorieDiff} cal above target — consider lighter portions`
                    : `▼ Plan is ${Math.abs(calorieDiff)} cal below target — consider adding snacks`
                }
              </div>
            </div>
          )}

          {/* Macro targets */}
          <div style={{ background: cardBg, border: `1px solid ${cardBorder}`, borderRadius: 16, padding: "1.25rem" }}>
            <div style={{ color: gold, fontSize: "0.7rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "0.75rem" }}>
              Recommended Daily Macros
            </div>
            {[
              { label: "Protein", grams: Math.round(weightKg * (goal === "muscle_gain" ? 2.2 : 1.6)), color: "#4ade80", cal: 4 },
              { label: "Carbs", grams: Math.round((targetCalories * 0.45) / 4), color: "#60a5fa", cal: 4 },
              { label: "Fat", grams: Math.round((targetCalories * 0.30) / 9), color: "#f97316", cal: 9 },
            ].map(m => (
              <div key={m.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.5rem 0", borderBottom: "1px solid #1a1a1a" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <div style={{ width: 10, height: 10, borderRadius: 2, background: m.color }} />
                  <span style={{ color: "#bbb", fontSize: "0.88rem" }}>{m.label}</span>
                </div>
                <div style={{ textAlign: "right" }}>
                  <span style={{ color: m.color, fontWeight: 700 }}>{m.grams}g</span>
                  <span style={{ color: "#555", fontSize: "0.75rem", marginLeft: "0.5rem" }}>({m.grams * m.cal} cal)</span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
