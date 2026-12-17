
"use client";

import { useState } from "react";
import { supabase } from "../api/lib/supabase";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        {
          redirectTo: `${window.location.origin}/auth/confirm?next=/reset-password`,
        }
      );

      if (error) {
        setMessage("Unable to send your reset link. Please try again.");
      } else {
        setMessage(
          "If an account exists with this email, a password reset link will be sent. Please check your inbox."
        );
      }
    } catch {
      setMessage("Something went wrong. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main>
      <h1>Forgot your password?</h1>

      <p>Enter the email address you used to create your account.</p>

      <form onSubmit={handleReset}>
        <input
          type="email"
          placeholder="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={inputStyle}
        />

        <button type="submit" disabled={loading} style={buttonStyle}>
          {loading ? "Sending..." : "Send reset link"}
        </button>
      </form>

      {message && <p>{message}</p>}

      <p>
        Remembered your password? <a href="/login">Log in</a>
      </p>
    </main>
  );
}

const inputStyle = {
  display: "block",
  width: "100%",
  boxSizing: "border-box" as const,
  padding: "12px",
  marginBottom: "14px",
  border: "1px solid #ccc",
  borderRadius: "6px",
};

const buttonStyle = {
  width: "100%",
  padding: "12px",
  background: "#315b36",
  color: "white",
  border: "none",
  borderRadius: "6px",
  cursor: "pointer",
};
