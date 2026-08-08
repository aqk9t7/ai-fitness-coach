import React, { useState, useEffect } from "react";
import { useFitness } from "../context/FitnessContext";
import { askAIChatbot } from "../services/geminiService";
import { supabase } from "../services/supabaseClient";

export function AIChatbot() {
  const { state } = useFitness();
  const { user, profile, dietPlan, workoutPlan } = state;

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      loadChatHistory();
    }
  }, [user]);

  const loadChatHistory = async () => {
    try {
      const { data, error } = await supabase
        .from("chat_messages")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: true });

      if (error) throw error;

      if (data && data.length > 0) {
        setMessages(data);
      } else {
        // Default welcome message
        setMessages([
          {
            role: "model",
            message: `Hello ${profile?.name || "there"}! 👋 I am your Gemini AI Fitness & Nutrition Coach. How can I help you reach your ${profile?.goal || "fitness"} goals today?`,
          },
        ]);
      }
    } catch (err) {
      console.error("Chat load error:", err);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userText = input.trim();
    setInput("");

    // Append user message UI immediately
    const userMsgObj = { role: "user", message: userText };
    setMessages((prev) => [...prev, userMsgObj]);
    setLoading(true);

    try {
      // 1. Save user message to Supabase
      if (user) {
        await supabase.from("chat_messages").insert({
          user_id: user.id,
          role: "user",
          message: userText,
        });
      }

      // 2. Query Gemini API with user context
      const context = { profile, dietPlan, workoutPlan };
      const replyText = await askAIChatbot(userText, context);

      // 3. Save AI response to Supabase
      if (user) {
        await supabase.from("chat_messages").insert({
          user_id: user.id,
          role: "model",
          message: replyText,
        });
      }

      // 4. Append model response to UI state
      setMessages((prev) => [...prev, { role: "model", message: replyText }]);
    } catch (err) {
      console.error("Send message error:", err);
      const errorMessage =
        err?.message || "Sorry, an error occurred while generating a response.";
      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          message: errorMessage,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-shell" style={{ maxWidth: "780px" }}>
      <h2 className="page-title">🤖 AI Fitness Coach Chatbot</h2>
      <p className="page-subtitle">
        Ask anything about workout techniques, diet modifications, recovery, or
        motivation!
      </p>

      <div
        className="page-panel"
        style={{
          height: "400px",
          overflowY: "auto",
          marginBottom: "15px",
          display: "flex",
          flexDirection: "column",
          gap: "10px",
        }}
      >
        {messages.map((msg, idx) => {
          const isUser = msg.role === "user";
          return (
            <div
              key={idx}
              className="page-card"
              style={{
                alignSelf: isUser ? "flex-end" : "flex-start",
                maxWidth: "75%",
                padding: "10px 14px",
                borderRadius: "12px",
                backgroundColor: isUser
                  ? "rgba(34, 197, 94, 0.12)"
                  : "rgba(255,255,255,0.08)",
                border: "1px solid var(--border)",
              }}
            >
              <strong>{isUser ? "You" : "🤖 Gemini Coach"}:</strong>
              <div style={{ marginTop: "4px", whiteSpace: "pre-wrap" }}>
                {msg.message}
              </div>
            </div>
          );
        })}
        {loading && (
          <div
            style={{
              alignSelf: "flex-start",
              color: "#666",
              fontStyle: "italic",
            }}
          >
            🤖 Gemini Coach is thinking...
          </div>
        )}
      </div>

      <form onSubmit={handleSend} style={{ display: "flex", gap: "10px" }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a fitness question... e.g. What is a healthy pre-workout snack?"
          style={{ flex: 1, padding: "10px" }}
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          style={{ padding: "10px 20px", fontWeight: "bold" }}
        >
          Send
        </button>
      </form>
    </div>
  );
}
