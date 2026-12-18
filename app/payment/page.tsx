
"use client";

import { useState } from "react";
import { supabase } from "../api/lib/supabase";

export default function PaymentPage() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handlePayment() {
    setLoading(true);
    setMessage("");

    try {
      const { data, error } = await supabase.auth.getSession();

      if (error || !data.session) {
        window.location.href = "/login";
        return;
      }

      const response = await fetch("/api/paystack/initialize", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${data.session.access_token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to start payment.");
      }

      const checkoutUrl = new URL(result.authorization_url);

      if (
        checkoutUrl.protocol !== "https:" ||
        checkoutUrl.hostname !== "checkout.paystack.com"
      ) {
        throw new Error("Invalid payment link. Please try again.");
      }

      window.location.href = checkoutUrl.toString();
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
    <main
      style={{
        maxWidth: "450px",
        margin: "70px auto",
        padding: "25px",
        textAlign: "center",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <h1>Pricing for Profit Assistant</h1>

      <p>Powered by TheChioma.Eni Framework.</p>

<p>Get access to your pricing and profit calculator.</p>

      <h2 style={{ fontSize: "36px", margin: "25px 0 5px" }}>
        ₦2,500
      </h2>

      <p>4 months of access</p>

      <p>
        One-time payment. No automatic recurring deductions.
      </p>

      <button
        onClick={handlePayment}
        disabled={loading}
        style={{
          width: "100%",
          padding: "15px",
          marginTop: "20px",
          background: "#315b36",
          color: "white",
          border: "none",
          borderRadius: "6px",
          fontSize: "16px",
          cursor: "pointer",
        }}
      >
        {loading ? "Connecting to Paystack..." : "Pay ₦2,500"}
      </button>

      {message && (
        <p style={{ color: "red", marginTop: "15px" }}>{message}</p>
      )}

      <div
        style={{
          marginTop: "35px",
          paddingTop: "20px",
          borderTop: "1px solid #ddd",
        }}
      >
        <h3>Need help?</h3>

        <p>
          Having trouble with payment or accessing your calculator?
          Chat with our support team on WhatsApp.
        </p>

        <a
          href="https://wa.me/2349065296865?text=Hello%2C%20I%20need%20help%20with%20my%20Pricing%20Profit%20Assistant%20account.%20Please%20assist%20me."
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: "inline-block",
            marginTop: "10px",
            padding: "12px 20px",
            background: "#315b36",
            color: "white",
            textDecoration: "none",
            borderRadius: "6px",
            fontWeight: "bold",
          }}
        >
          Contact Support on WhatsApp
        </a>
      </div>
    </main>
  );
}
