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

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    });

    if (error) {
      setMessage(error.message);
    } else {
      setMessage(
        "If an account exists with this email, a password reset link will be sent. Please check your inbox."
      );
    }

    setLoading(false);
  }

  return (
    <main style={{ maxWidth: "420px", margin: "60px auto", padding: "20px" }}>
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