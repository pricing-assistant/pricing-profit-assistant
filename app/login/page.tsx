
"use client";

import { useState } from "react";
import { supabase } from "../api/lib/supabase";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setMessage(error.message);
        setLoading(false);
        return;
      }

      const token = data.session?.access_token;

      if (!token) {
        setMessage("Unable to confirm your login. Please try again.");
        setLoading(false);
        return;
      }

      const response = await fetch("/api/access", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Unable to check your access. Please try again.");
      }

      const access = await response.json();

      window.location.href = access.active ? "/" : "/payment";
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: "420px", margin: "60px auto", padding: "20px" }}>
      <h1>Welcome back</h1>
      <p>Log in to your Pricing for Profit Assistant account.</p>

      <form onSubmit={handleLogin}>
        <input
          type="email"
          placeholder="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={inputStyle}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={inputStyle}
        />

        <button type="submit" disabled={loading} style={buttonStyle}>
          {loading ? "Checking your account..." : "Log in"}
        </button>
      </form>

      {message && <p>{message}</p>}

      <p>
        Don't have an account? <a href="/signup">Create one</a>
      </p>
    </main>
  );
}

const inputStyle = {
  display: "block",
  width: "100%",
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
