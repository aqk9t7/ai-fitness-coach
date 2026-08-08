import React, { useState } from "react";
import { supabase } from "../services/supabaseClient";
import { useFitness } from "../context/FitnessContext";

export function Auth({ setPage, theme, toggleTheme }) {
  const { dispatch, loadUserData } = useFitness();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const isDark = theme === "dark";

  const finishAuth = async (user) => {
    if (isSignUp) {
      const { error: profileError } = await supabase.from("profiles").upsert({
        id: user.id,
        name: name || email.split("@")[0],
        role: isAdmin ? "admin" : "user",
        age: 25,
        gender: "Not specified",
        height: 170,
        weight: 70,
        fitness_level: "Beginner",
        goal: "Weight Loss",
        allergies: "None",
      });

      if (profileError) {
        console.error("Profile creation error:", profileError);
      }
    }

    dispatch({ type: "SET_USER", payload: user });
    await loadUserData(user.id);
    setPage("dashboard");
  };

  const buildFriendlyMessage = (err) => {
    const message = err?.message || "";

    if (message.includes("rate limit") || message.includes("rate exceeded")) {
      return "Too many login attempts. Please wait a few minutes and try again, or use a different email address.";
    }

    if (message.includes("invalid login credentials")) {
      return "The email or password is incorrect. Please try again.";
    }

    if (message.includes("email not confirmed")) {
      return "Please confirm your email before signing in.";
    }

    return message || "An error occurred during authentication.";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    if (!email.trim() || !password) {
      setMessage("Please enter both your email and password.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      if (isSignUp) {
        const signUpResult = await supabase.auth.signUp({
          email: email.trim(),
          password,
        });

        if (signUpResult.error) throw signUpResult.error;

        if (signUpResult.data?.session?.user) {
          await finishAuth(signUpResult.data.session.user);
          setMessage(
            `Account created successfully! Welcome${isAdmin ? " as admin" : ""}!`,
          );
          return;
        }

        const signInResult = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (signInResult.error) throw signInResult.error;
        if (signInResult.data?.user) {
          await finishAuth(signInResult.data.user);
          setMessage(
            `Account created successfully! Welcome${isAdmin ? " as admin" : ""}!`,
          );
        } else {
          throw new Error(
            "Your account was created, but we could not log you in automatically.",
          );
        }
      } else {
        const signInResult = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (signInResult.error) throw signInResult.error;

        if (signInResult.data?.user) {
          await finishAuth(signInResult.data.user);
          setMessage("Signed in successfully.");
        }
      }
    } catch (err) {
      console.error("Auth Error:", err);
      setMessage(buildFriendlyMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        maxWidth: "460px",
        margin: "40px auto",
        padding: "24px",
        borderRadius: "24px",
        border: `1px solid ${isDark ? "#334155" : "#e2e8f0"}`,
        background: isDark
          ? "rgba(15, 23, 42, 0.9)"
          : "rgba(255, 255, 255, 0.9)",
        boxShadow: isDark
          ? "0 20px 45px rgba(2, 6, 23, 0.35)"
          : "0 18px 40px rgba(15, 23, 42, 0.08)",
        backdropFilter: "blur(16px)",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "8px",
        }}
      >
        <div>
          <h2 style={{ margin: "0 0 6px 0" }}>
            {isSignUp ? "Create an Account" : "Login to AI Fitness Coach"}
          </h2>
          <p style={{ margin: 0, color: isDark ? "#cbd5e1" : "#475569" }}>
            {isSignUp
              ? "Start your fitness journey with a polished coaching experience."
              : "Welcome back — your next goal is waiting."}
          </p>
        </div>
        <button
          type="button"
          className="theme-switch"
          onClick={toggleTheme}
          aria-label="Toggle theme"
        >
          <span
            className={`theme-switch-track ${theme === "dark" ? "dark" : "light"}`}
          >
            <span
              className={`theme-switch-thumb ${theme === "dark" ? "active" : ""}`}
            />
          </span>
          <span className="theme-switch-icon">
            {theme === "dark" ? "🌙" : "☀️"}
          </span>
        </button>
      </div>

      {message && (
        <div
          style={{
            padding: "10px 12px",
            marginBottom: "15px",
            borderRadius: "12px",
            background: isDark ? "rgba(59, 130, 246, 0.16)" : "#eff6ff",
            border: `1px solid ${isDark ? "#3b82f6" : "#bfdbfe"}`,
            color: isDark ? "#dbeafe" : "#1d4ed8",
          }}
        >
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {isSignUp && (
          <div style={{ marginBottom: "12px" }}>
            <label style={{ display: "block", marginBottom: "4px" }}>
              Full Name:
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Alex Smith"
              style={{ width: "100%", padding: "8px" }}
            />
          </div>
        )}

        <div style={{ marginBottom: "12px" }}>
          <label style={{ display: "block", marginBottom: "4px" }}>
            Email Address:
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="alex@example.com"
            style={{ width: "100%", padding: "8px" }}
          />
        </div>

        <div style={{ marginBottom: "15px" }}>
          <label style={{ display: "block", marginBottom: "4px" }}>
            Password:
          </label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            style={{
              width: "100%",
              padding: "8px",
              background: isDark ? "#020617" : "#fff",
              color: isDark ? "#f8fafc" : "#0f172a",
            }}
          />
        </div>

        {isSignUp && (
          <div style={{ marginBottom: "15px" }}>
            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                cursor: "pointer",
                color: isDark ? "#cbd5e1" : "#334155",
              }}
            >
              <input
                type="checkbox"
                checked={isAdmin}
                onChange={(e) => setIsAdmin(e.target.checked)}
              />
              Create admin account
            </label>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="action-btn primary"
          style={{ width: "100%", padding: "10px", fontWeight: "bold" }}
        >
          {loading ? "Please wait..." : isSignUp ? "Sign Up" : "Log In"}
        </button>
      </form>

      <hr style={{ margin: "20px 0" }} />

      <p style={{ textAlign: "center" }}>
        {isSignUp ? "Already have an account?" : "Don't have an account yet?"}{" "}
        <button
          type="button"
          className="action-btn"
          onClick={() => {
            setIsSignUp(!isSignUp);
            setMessage("");
          }}
        >
          {isSignUp ? "Switch to Login" : "Switch to Sign Up"}
        </button>
      </p>
    </div>
  );
}
