
"use client";

import { useState } from "react";
import { supabase } from "../api/lib/supabase";

export default function SignupPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");

    const cleanName = fullName.trim();
    const cleanEmail = email.trim();

    if (!cleanName || !cleanEmail) {
      setMessage("Please enter your full name and email address.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Your passwords do not match.");
      return;
    }

    if (password.length < 6) {
      setMessage("Your password must be at least 6 characters.");
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/payment`,
          data: {
            full_name: cleanName,
          },
        },
      });

      if (error) {
        setMessage(error.message);
        return;
      }

      setMessage(
        "Account created! Please check your email for a confirmation link."
      );
    } catch {
      setMessage(
        "Something went wrong. Please check your internet connection and try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: "420px", margin: "60px auto", padding: "20px" }}>
      <h1>Create your account</h1>
      <p>Powered by TheChioma.Eni Framework.</p>
<p>Create your account to access the calculator.</p>

      <form onSubmit={handleSignup}>
        <input
          type="text"
          placeholder="Full name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
          style={inputStyle}
        />

        <input
          type="email"
          placeholder="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={inputStyle}
        />

        <input
          type={showPassword ? "text" : "password"}
          placeholder="Password (at least 6 characters)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
          style={inputStyle}
        />

        <input
          type={showPassword ? "text" : "password"}
          placeholder="Confirm password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
          minLength={6}
          style={inputStyle}
        />

        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          style={eyeButtonStyle}
        >
          {showPassword ? "Hide passwords" : "Show passwords"}
        </button>

        <button type="submit" disabled={loading} style={buttonStyle}>
          {loading ? "Creating account..." : "Create account"}
        </button>
      </form>

      {message && <p>{message}</p>}

      <p>
        Already have an account? <a href="/login">Log in</a>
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

const eyeButtonStyle = {
  display: "block",
  marginBottom: "18px",
  border: "none",
  background: "transparent",
  color: "#315b36",
  cursor: "pointer",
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
