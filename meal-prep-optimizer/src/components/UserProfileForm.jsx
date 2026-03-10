import { useState, useCallback } from "react"

const DIETARY_OPTIONS = ["Vegan","Vegetarian","Gluten-Free","Dairy-Free","Nut-Free","Halal","No Restrictions"]
const FITNESS_GOALS = [
  { value: "weight_loss", label: "Weight Loss", icon: "⬇️" },
  { value: "muscle_gain", label: "Muscle Gain", icon: "💪" },
  { value: "maintenance", label: "Maintenance", icon: "⚖️" },
  { value: "endurance", label: "Endurance", icon: "🏃" },
]
const PROTEINS = ["Chicken","Beef","Fish","Tofu","Pork","Lamb","Eggs","Shrimp"]
const CUISINES = ["Any","Mediterranean","Asian","Mexican","American","Italian","Indian","Middle-Eastern"]
const SKILLS = [
  { value: "beginner", label: "Beginner", icon: "🥄", sub: "Simple, step-by-step recipes" },
  { value: "intermediate", label: "Intermediate", icon: "🍳", sub: "Comfortable in the kitchen" },
  { value: "chef", label: "Advanced", icon: "👨‍🍳", sub: "Complex techniques welcome" },
]
const MEAL_TYPES = ["breakfast","lunch","dinner","snack","dessert"]

// Design tokens
const gold = "#d4a853"
const goldDim = "rgba(212,168,83,0.15)"
const cardBg = "#111111"
const cardBorder = "#1e1e1e"
const textMuted = "#666"
const textSub = "#999"

const T = {
  wrap: { maxWidth: 580, margin: "0 auto", padding: "2rem 1.25rem 4rem" },
  hero: { textAlign: "center", padding: "3rem 0 2rem", position: "relative" },
  heroAccent: { width: 60, height: 3, background: gold, margin: "1rem auto 0", borderRadius: 2 },
  heroTitle: { fontSize: "clamp(2rem, 5vw, 2.8rem)", fontWeight: 900, lineHeight: 1.1, letterSpacing: "-0.02em" },
  heroSub: { color: textSub, fontSize: "0.95rem", marginTop: "0.75rem", fontWeight: 400 },
  section: { background: cardBg, border: `1px solid ${cardBorder}`, borderRadius: 20, padding: "1.5rem", marginBottom: "1rem", position: "relative", overflow: "hidden" },
  sectionAccent: { position: "absolute", top: 0, left: 0, width: 3, height: "100%", background: gold, borderRadius: "20px 0 0 20px" },
  sLabel: { fontSize: "0.7rem", fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: gold, marginBottom: "0.4rem" },
  sTitle: { fontSize: "1.05rem", fontWeight: 600, color: "white", marginBottom: "0.25rem" },
  sSub: { fontSize: "0.82rem", color: textMuted, marginBottom: "1.1rem" },
  chipRow: { display: "flex", flexWrap: "wrap", gap: "0.4rem" },
  goalGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.6rem" },
  sliderRow: { display: "flex", justifyContent: "space-between", color: "#444", fontSize: "0.72rem", marginTop: "0.4rem" },
  numberInput: {
    width: 72, background: "#1a1a1a", border: `1px solid #2a2a2a`,
    borderRadius: 8, padding: "0.4rem 0.6rem", color: "white",
    fontSize: "0.9rem", textAlign: "center", outline: "none",
  },
  sliderLabel: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.25rem" },
  labelText: { color: "#bbb", fontSize: "0.88rem", fontWeight: 500 },
  textInput: {
    width: "100%", background: "#1a1a1a", border: "1px solid #2a2a2a",
    borderRadius: 10, padding: "0.65rem 0.9rem", color: "white",
    fontSize: "0.9rem", outline: "none", marginTop: "0.25rem",
  },
  submitBtn: {
    width: "100%", padding: "1.1rem", borderRadius: 16, border: "none",
    background: `linear-gradient(135deg, ${gold}, #b8892e)`,
    color: "#0a0a0a", fontSize: "1rem", fontWeight: 700,
    cursor: "pointer", letterSpacing: "0.02em", marginTop: "0.5rem",
    boxShadow: `0 4px 24px rgba(212,168,83,0.25)`,
  },
  divider: { height: 1, background: "#1a1a1a", margin: "1.25rem 0" },
}

const chip = (selected) => ({
  padding: "0.45rem 1rem", borderRadius: 999, fontSize: "0.82rem",
  fontWeight: 500, cursor: "pointer", border: `1px solid ${selected ? gold : "#2a2a2a"}`,
  background: selected ? goldDim : "transparent",
  color: selected ? gold : textSub, transition: "all 0.15s",
  letterSpacing: "0.01em",
})

const goalBtn = (selected) => ({
  padding: "0.85rem 1rem", borderRadius: 14, cursor: "pointer",
  border: `1px solid ${selected ? gold : "#2a2a2a"}`,
  background: selected ? goldDim : "#0d0d0d",
  textAlign: "left", transition: "all 0.15s",
})

const skillBtn = (selected) => ({
  padding: "0.85rem 1rem", borderRadius: 14, cursor: "pointer",
  border: `1px solid ${selected ? gold : "#2a2a2a"}`,
  background: selected ? goldDim : "#0d0d0d",
  textAlign: "left", width: "100%", transition: "all 0.15s",
})

const mealTypeBtn = (selected) => ({
  padding: "0.5rem 0.9rem", borderRadius: 10, cursor: "pointer",
  border: `1px solid ${selected ? gold : "#2a2a2a"}`,
  background: selected ? goldDim : "transparent",
  color: selected ? gold : textSub, fontSize: "0.82rem",
  fontWeight: 500, textTransform: "capitalize", transition: "all 0.15s",
})

// Slider + number input combo
function SliderInput({ label, value, min, max, step = 1, onChange, unit = "", prefix = "" }) {
  const handleSlider = (e) => onChange(Number(e.target.value))
  const handleNumber = (e) => {
    const v = Number(e.target.value)
    if (!isNaN(v)) onChange(Math.min(Math.max(v, min), max))
  }
  return (
    <div>
      <div style={T.sliderLabel}>
        <span style={T.labelText}>{label}</span>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          {prefix && <span style={{ color: textMuted, fontSize: "0.8rem" }}>{prefix}</span>}
          <input
            type="number"
            value={value}
            min={min}
            max={max}
            step={step}
            onChange={handleNumber}
            style={T.numberInput}
          />
          {unit && <span style={{ color: textMuted, fontSize: "0.8rem" }}>{unit}</span>}
        </div>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={handleSlider} />
      <div style={T.sliderRow}>
        <span>{prefix}{min}{unit}</span>
        <span>{prefix}{max}{unit}</span>
      </div>
    </div>
  )
}

const INITIAL = {
  dietaryRestrictions: [],
  allergies: "",
  fitnessGoal: "",
  proteins: ["Chicken"],
  cuisine: "Any",
  skillLevel: "beginner",
  mealTypes: ["breakfast", "lunch", "dinner"],
  budget: 100,
  servings: 2,
  cookingNights: 3,
  prepTime: 60,
}

export default function UserProfileForm({ onSubmit }) {
  const [form, setForm] = useState(INITIAL)
  const [step, setStep] = useState(0) // multi-step form

  const toggleArray = useCallback((field, value) => {
    setForm(prev => ({
      ...prev,
      [field]: prev[field].includes(value)
        ? prev[field].filter(v => v !== value)
        : [...prev[field], value]
    }))
  }, [])

  const set = useCallback((field, value) => {
    setForm(prev => ({ ...prev, [field]: value }))
  }, [])

  const handleSubmit = useCallback(() => {
    if (!form.fitnessGoal) { alert("Please select a fitness goal!"); return }
    if (form.proteins.length === 0) { alert("Please select at least one protein!"); return }
    if (form.mealTypes.length === 0) { alert("Please select at least one meal type!"); return }
    onSubmit(form)
  }, [form, onSubmit])

  const steps = [
    {
      label: "Diet & Goals",
      content: (
        <>
          {/* Dietary */}
          <div style={T.section} className="fade-up">
            <div style={T.sectionAccent} />
            <div style={T.sLabel}>Step 1</div>
            <div style={T.sTitle}>Dietary Restrictions</div>
            <div style={T.sSub}>Select all that apply</div>
            <div style={T.chipRow}>
              {DIETARY_OPTIONS.map(o => (
                <button key={o} onClick={() => toggleArray("dietaryRestrictions", o)} style={chip(form.dietaryRestrictions.includes(o))}>{o}</button>
              ))}
            </div>
            <div style={T.divider} />
            <div style={T.sTitle}>Allergies & Intolerances</div>
            <div style={T.sSub}>Any specific ingredients to avoid</div>
            <input
              type="text" placeholder="e.g. shellfish, sesame, mushrooms..."
              maxLength={80} value={form.allergies}
              onChange={e => set("allergies", e.target.value)}
              style={T.textInput}
            />
          </div>

          {/* Fitness Goal */}
          <div style={T.section} className="fade-up-delay-1">
            <div style={T.sectionAccent} />
            <div style={T.sLabel}>Step 2</div>
            <div style={T.sTitle}>Fitness Goal</div>
            <div style={T.sSub}>We'll calibrate calories and macros around this</div>
            <div style={T.goalGrid}>
              {FITNESS_GOALS.map(g => (
                <button key={g.value} onClick={() => set("fitnessGoal", g.value)} style={goalBtn(form.fitnessGoal === g.value)}>
                  <div style={{ fontSize: "1.4rem", marginBottom: "0.3rem" }}>{g.icon}</div>
                  <div style={{ color: form.fitnessGoal === g.value ? gold : "white", fontWeight: 600, fontSize: "0.9rem" }}>{g.label}</div>
                </button>
              ))}
            </div>
          </div>
        </>
      )
    },
    {
      label: "Food Preferences",
      content: (
        <>
          {/* Proteins */}
          <div style={T.section} className="fade-up">
            <div style={T.sectionAccent} />
            <div style={T.sLabel}>Step 3</div>
            <div style={T.sTitle}>Preferred Proteins</div>
            <div style={T.sSub}>Select everything you enjoy</div>
            <div style={T.chipRow}>
              {PROTEINS.map(p => (
                <button key={p} onClick={() => toggleArray("proteins", p)} style={chip(form.proteins.includes(p))}>{p}</button>
              ))}
            </div>
          </div>

          {/* Cuisine */}
          <div style={T.section} className="fade-up-delay-1">
            <div style={T.sectionAccent} />
            <div style={T.sLabel}>Step 4</div>
            <div style={T.sTitle}>Cuisine Style</div>
            <div style={T.sSub}>Pick a vibe for your meals</div>
            <div style={T.chipRow}>
              {CUISINES.map(c => (
                <button key={c} onClick={() => set("cuisine", c)} style={chip(form.cuisine === c)}>{c}</button>
              ))}
            </div>
          </div>

          {/* Meal types */}
          <div style={T.section} className="fade-up-delay-2">
            <div style={T.sectionAccent} />
            <div style={T.sLabel}>Step 5</div>
            <div style={T.sTitle}>Meal Types</div>
            <div style={T.sSub}>Which meals do you want planned?</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
              {MEAL_TYPES.map(m => (
                <button key={m} onClick={() => toggleArray("mealTypes", m)} style={mealTypeBtn(form.mealTypes.includes(m))}>
                  {m === "breakfast" ? "🌅" : m === "lunch" ? "☀️" : m === "dinner" ? "🌙" : m === "snack" ? "🍎" : "🍰"} {m}
                </button>
              ))}
            </div>
          </div>
        </>
      )
    },
    {
      label: "Schedule & Budget",
      content: (
        <>
          {/* Skill */}
          <div style={T.section} className="fade-up">
            <div style={T.sectionAccent} />
            <div style={T.sLabel}>Step 6</div>
            <div style={T.sTitle}>Cooking Skill</div>
            <div style={T.sSub}>Beginners get detailed step-by-step instructions</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              {SKILLS.map(s => (
                <button key={s.value} onClick={() => set("skillLevel", s.value)} style={skillBtn(form.skillLevel === s.value)}>
                  <span style={{ fontSize: "1.2rem", marginRight: "0.6rem" }}>{s.icon}</span>
                  <span style={{ color: form.skillLevel === s.value ? gold : "white", fontWeight: 600, fontSize: "0.9rem" }}>{s.label}</span>
                  <div style={{ color: textMuted, fontSize: "0.78rem", marginTop: "0.2rem", paddingLeft: "1.8rem" }}>{s.sub}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Budget + servings */}
          <div style={T.section} className="fade-up-delay-1">
            <div style={T.sectionAccent} />
            <div style={T.sLabel}>Step 7</div>
            <div style={T.sTitle}>Budget & Servings</div>
            <div style={T.sSub}>We'll estimate your real grocery cost</div>
            <SliderInput label="Weekly grocery budget" value={form.budget} min={50} max={300} step={1} onChange={v => set("budget", v)} prefix="$" />
            <div style={{ height: "1.25rem" }} />
            <SliderInput label="Servings per meal" value={form.servings} min={1} max={8} onChange={v => set("servings", v)} unit=" people" />
          </div>

          {/* Schedule */}
          <div style={T.section} className="fade-up-delay-2">
            <div style={T.sectionAccent} />
            <div style={T.sLabel}>Step 8</div>
            <div style={T.sTitle}>Your Schedule</div>
            <div style={T.sSub}>We'll plan around your available time</div>
            <SliderInput label="Nights you cook per week" value={form.cookingNights} min={1} max={7} onChange={v => set("cookingNights", v)} unit=" nights" />
            <div style={{ height: "1.25rem" }} />
            <SliderInput label="Weekly prep time" value={form.prepTime} min={30} max={180} step={15} onChange={v => set("prepTime", v)} unit=" min" />
          </div>
        </>
      )
    }
  ]

  return (
    <div style={T.wrap}>
      {/* Hero */}
      <div style={T.hero} className="fade-up">
        <div style={{ fontSize: "3rem", marginBottom: "0.5rem" }}>🍱</div>
        <h1 style={T.heroTitle}>
          Your Personal<br />
          <span style={{ color: gold }}>Meal Planner</span>
        </h1>
        <p style={T.heroSub}>AI-powered plans built around your life</p>
        <div style={T.heroAccent} />
      </div>

      {/* Step tabs */}
      <div style={{ display: "flex", gap: "0.4rem", marginBottom: "1.5rem", background: cardBg, border: `1px solid ${cardBorder}`, borderRadius: 14, padding: "0.4rem" }}>
        {steps.map((s, i) => (
          <button
            key={i}
            onClick={() => setStep(i)}
            style={{
              flex: 1, padding: "0.6rem", borderRadius: 10, border: "none",
              background: step === i ? goldDim : "transparent",
              color: step === i ? gold : textMuted,
              fontSize: "0.78rem", fontWeight: 600, cursor: "pointer",
              borderBottom: step === i ? `2px solid ${gold}` : "2px solid transparent",
            }}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Step content */}
      {steps[step].content}

      {/* Navigation */}
      <div style={{ display: "flex", gap: "0.75rem", marginTop: "0.5rem" }}>
        {step > 0 && (
          <button
            onClick={() => setStep(s => s - 1)}
            style={{ flex: 1, padding: "1rem", borderRadius: 16, border: `1px solid #2a2a2a`, background: "transparent", color: textSub, fontSize: "0.95rem", cursor: "pointer" }}
          >
            ← Back
          </button>
        )}
        {step < steps.length - 1 ? (
          <button
            onClick={() => setStep(s => s + 1)}
            style={{ flex: 1, padding: "1rem", borderRadius: 16, border: "none", background: `linear-gradient(135deg, ${gold}, #b8892e)`, color: "#0a0a0a", fontSize: "0.95rem", fontWeight: 700, cursor: "pointer" }}
          >
            Next →
          </button>
        ) : (
          <button onClick={handleSubmit} style={{ ...T.submitBtn, flex: 1 }}>
            ✨ Generate My Meal Plan
          </button>
        )}
      </div>

      {/* Progress dots */}
      <div style={{ display: "flex", justifyContent: "center", gap: "0.4rem", marginTop: "1.25rem" }}>
        {steps.map((_, i) => (
          <div key={i} onClick={() => setStep(i)} style={{ width: i === step ? 20 : 6, height: 6, borderRadius: 3, background: i === step ? gold : "#2a2a2a", cursor: "pointer", transition: "all 0.3s" }} />
        ))}
      </div>
    </div>
  )
}