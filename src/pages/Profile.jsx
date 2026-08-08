import React, { useState, useEffect } from "react";
import { useFitness } from "../context/FitnessContext";
import { supabase } from "../services/supabaseClient";

export function Profile() {
  const { state, dispatch } = useFitness();
  const { user, profile } = state;

  const [formData, setFormData] = useState({
    name: "",
    age: "",
    gender: "Male",
    height: "",
    weight: "",
    fitness_level: "Beginner",
    allergies: "",
    goal: "Weight Loss",
  });

  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  useEffect(() => {
    if (profile) {
      setFormData({
        name: profile.name || "",
        age: profile.age || "",
        gender: profile.gender || "Male",
        height: profile.height || "",
        weight: profile.weight || "",
        fitness_level: profile.fitness_level || "Beginner",
        allergies: profile.allergies || "",
        goal: profile.goal || "Weight Loss",
      });
    }
  }, [profile]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);
    setStatusMsg("");

    try {
      const updatedProfile = {
        id: user.id,
        name: formData.name,
        age: parseInt(formData.age, 10) || 0,
        gender: formData.gender,
        height: parseFloat(formData.height) || 0,
        weight: parseFloat(formData.weight) || 0,
        fitness_level: formData.fitness_level,
        allergies: formData.allergies,
        goal: formData.goal,
        role: profile?.role || "user",
      };

      const { error } = await supabase.from("profiles").upsert(updatedProfile);

      if (error) throw error;

      dispatch({ type: "SET_PROFILE", payload: updatedProfile });
      setStatusMsg("Profile saved successfully to Supabase!");
    } catch (err) {
      console.error("Profile update error:", err);
      setStatusMsg(`Error updating profile: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-shell" style={{ maxWidth: "680px" }}>
      <h2 className="page-title">👤 User Profile</h2>
      <p className="page-subtitle">
        Store your personal metrics so Gemini AI can generate tailored diet and
        workout plans.
      </p>

      {statusMsg && <div className="page-message">{statusMsg}</div>}

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: "12px" }}>
          <label style={{ display: "block", marginBottom: "4px" }}>Name:</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            style={{ width: "100%", padding: "8px" }}
          />
        </div>

        <div style={{ display: "flex", gap: "15px", marginBottom: "12px" }}>
          <div style={{ flex: 1 }}>
            <label style={{ display: "block", marginBottom: "4px" }}>
              Age:
            </label>
            <input
              type="number"
              name="age"
              value={formData.age}
              onChange={handleChange}
              placeholder="e.g. 24"
              style={{ width: "100%", padding: "8px" }}
            />
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ display: "block", marginBottom: "4px" }}>
              Gender:
            </label>
            <select
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              style={{ width: "100%", padding: "8px" }}
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        <div style={{ display: "flex", gap: "15px", marginBottom: "12px" }}>
          <div style={{ flex: 1 }}>
            <label style={{ display: "block", marginBottom: "4px" }}>
              Height (cm):
            </label>
            <input
              type="number"
              name="height"
              value={formData.height}
              onChange={handleChange}
              placeholder="e.g. 175"
              style={{ width: "100%", padding: "8px" }}
            />
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ display: "block", marginBottom: "4px" }}>
              Weight (kg):
            </label>
            <input
              type="number"
              step="0.1"
              name="weight"
              value={formData.weight}
              onChange={handleChange}
              placeholder="e.g. 72.5"
              style={{ width: "100%", padding: "8px" }}
            />
          </div>
        </div>

        <div style={{ marginBottom: "12px" }}>
          <label style={{ display: "block", marginBottom: "4px" }}>
            Fitness Experience Level:
          </label>
          <select
            name="fitness_level"
            value={formData.fitness_level}
            onChange={handleChange}
            style={{ width: "100%", padding: "8px" }}
          >
            <option value="Beginner">Beginner (New to exercise)</option>
            <option value="Intermediate">
              Intermediate (6+ months training)
            </option>
            <option value="Advanced">
              Advanced (2+ years consistent training)
            </option>
          </select>
        </div>

        <div style={{ marginBottom: "12px" }}>
          <label style={{ display: "block", marginBottom: "4px" }}>
            Primary Goal:
          </label>
          <select
            name="goal"
            value={formData.goal}
            onChange={handleChange}
            style={{ width: "100%", padding: "8px" }}
          >
            <option value="Weight Loss">Weight Loss</option>
            <option value="Weight Gain">Weight Gain</option>
            <option value="Muscle Gain">Muscle Gain</option>
            <option value="Maintenance">Maintenance</option>
          </select>
        </div>

        <div style={{ marginBottom: "15px" }}>
          <label style={{ display: "block", marginBottom: "4px" }}>
            Allergies or Dietary Restrictions:
          </label>
          <input
            type="text"
            name="allergies"
            value={formData.allergies}
            onChange={handleChange}
            placeholder="e.g. Lactose intolerant, Peanut allergy, Vegan, None"
            style={{ width: "100%", padding: "8px" }}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{ padding: "10px 20px", fontWeight: "bold" }}
        >
          {loading ? "Saving..." : "Save Profile"}
        </button>
      </form>
    </div>
  );
}
