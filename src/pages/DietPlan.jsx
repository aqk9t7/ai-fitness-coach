import React, { useState } from "react";
import { useFitness } from "../context/FitnessContext";
import { generateDietPlan } from "../services/geminiService";
import { supabase } from "../services/supabaseClient";

export function DietPlan() {
  const { state, dispatch } = useFitness();
  const { user, profile, dietPlan } = state;
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  const handleGenerate = async () => {
    if (!profile) {
      setStatusMsg("Please complete your profile details first!");
      return;
    }

    setLoading(true);
    setStatusMsg("Asking Gemini AI to generate your personalized diet plan...");

    try {
      // 1. Call Gemini API
      const newPlan = await generateDietPlan(profile);

      // 2. Save plan to Supabase diet_plans table
      if (user) {
        const { error } = await supabase.from("diet_plans").insert({
          user_id: user.id,
          plan_data: newPlan,
        });

        if (error) {
          console.error("Supabase diet_plans insert error:", error);
        }
      }

      // 3. Update global context state
      dispatch({ type: "SET_DIET_PLAN", payload: newPlan });
      setStatusMsg("New Diet Plan successfully generated and saved!");
    } catch (err) {
      console.error("Diet generation error:", err);
      setStatusMsg(
        `Error generating diet plan: ${err.message || "Unknown error"}`,
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-shell" style={{ maxWidth: "860px" }}>
      <h2 className="page-title">🥗 AI Diet & Nutrition Plan</h2>
      <p className="page-subtitle">
        Personalized meal recommendations calculated based on your weight (
        <strong>{profile?.weight || "--"} kg</strong>), height (
        <strong>{profile?.height || "--"} cm</strong>), and goal (
        <strong>{profile?.goal || "General Health"}</strong>).
      </p>

      <button
        onClick={handleGenerate}
        disabled={loading}
        style={{
          padding: "10px 20px",
          fontWeight: "bold",
          marginBottom: "20px",
          cursor: "pointer",
        }}
      >
        {loading ? "Generating with Gemini AI..." : "✨ Generate AI Diet Plan"}
      </button>

      {statusMsg && <div className="page-message">{statusMsg}</div>}

      {dietPlan ? (
        <div className="page-panel">
          <h3>{dietPlan.title || "Your Diet Plan"}</h3>

          <div
            className="page-card"
            style={{ display: "flex", gap: "20px", marginBottom: "15px" }}
          >
            <div>
              <strong>Total Daily Calories:</strong>{" "}
              {dietPlan.totalCalories || 2000} kcal
            </div>
            <div>
              <strong>Protein:</strong> {dietPlan.macros?.protein || "N/A"}
            </div>
            <div>
              <strong>Carbs:</strong> {dietPlan.macros?.carbs || "N/A"}
            </div>
            <div>
              <strong>Fats:</strong> {dietPlan.macros?.fats || "N/A"}
            </div>
          </div>

          <h4>Recommended Daily Meals</h4>
          <table
            border="1"
            cellPadding="8"
            style={{
              width: "100%",
              borderCollapse: "collapse",
              marginBottom: "15px",
              background: "#fff",
            }}
          >
            <thead>
              <tr style={{ background: "#eee" }}>
                <th>Meal</th>
                <th>Food Items</th>
                <th>Est. Calories</th>
                <th>Protein</th>
              </tr>
            </thead>
            <tbody>
              {dietPlan.meals &&
                dietPlan.meals.map((meal, idx) => (
                  <tr key={idx}>
                    <td>
                      <strong>{meal.name}</strong>
                    </td>
                    <td>{meal.food}</td>
                    <td>{meal.calories} kcal</td>
                    <td>{meal.protein}</td>
                  </tr>
                ))}
            </tbody>
          </table>

          {dietPlan.tips && dietPlan.tips.length > 0 && (
            <div>
              <h4>Nutritionist Tips</h4>
              <ul>
                {dietPlan.tips.map((tip, idx) => (
                  <li key={idx}>{tip}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      ) : (
        <p>No diet plan generated yet. Click the button above to create one!</p>
      )}
    </div>
  );
}
