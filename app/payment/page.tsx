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
        minHeight: "100vh",
        background: "#f6f2e9",
        padding: "45px 18px",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        boxSizing: "border-box",
        fontFamily:
          "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        color: "#26372b",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "470px",
          background: "#ffffff",
          borderRadius: "20px",
          padding: "38px 28px",
          boxSizing: "border-box",
          boxShadow: "0 12px 45px rgba(40, 60, 42, 0.08)",
          border: "1px solid #eee9df",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div
            style={{
              width: "54px",
              height: "54px",
              borderRadius: "16px",
              background: "#eaf0e8",
              color: "#315b36",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 18px",
              fontSize: "25px",
              fontWeight: "bold",
            }}
          >
            P
          </div>

          <h1
            style={{
              fontFamily: "Georgia, serif",
              fontSize: "29px",
              fontWeight: "600",
              margin: "0 0 9px",
              color: "#26372b",
            }}
          >
            Pricing for Profit Assistant
          </h1>

          <p
            style={{
              fontSize: "12px",
              letterSpacing: "1.5px",
              textTransform: "uppercase",
              color: "#8b927f",
              margin: "0 0 22px",
            }}
          >
            Powered by TheChioma.Eni Framework
          </p>

          <div
            style={{
              height: "1px",
              background: "#eee9df",
              marginBottom: "25px",
            }}
          />

          <p
            style={{
              fontSize: "15px",
              color: "#687267",
              lineHeight: "1.7",
              margin: "0 0 24px",
            }}
          >
            Get access to your pricing and profit calculator.
            Make better pricing decisions and take control of your numbers.
          </p>

          <div
            style={{
              background: "#f8f7f2",
              borderRadius: "14px",
              padding: "25px 15px",
              marginBottom: "22px",
            }}
          >
            <p
              style={{
                fontSize: "12px",
                color: "#788174",
                margin: "0 0 8px",
                textTransform: "uppercase",
                letterSpacing: "1.5px",
              }}
            >
              One-time access
            </p>

            <h2
              style={{
                fontFamily: "Georgia, serif",
                fontSize: "43px",
                fontWeight: "600",
                color: "#315b36",
                margin: "0",
              }}
            >
              ₦2,500
            </h2>

            <p
              style={{
                fontSize: "14px",
                color: "#687267",
                margin: "8px 0 0",
              }}
            >
              4 months of access
            </p>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              marginBottom: "22px",
              fontSize: "13px",
              color: "#687267",
            }}
          >
            <span style={{ color: "#315b36", fontSize: "17px" }}>✓</span>
            No automatic recurring deductions
          </div>

          <button
            onClick={handlePayment}
            disabled={loading}
            style={{
              width: "100%",
              padding: "16px",
              background: loading ? "#718573" : "#315b36",
              color: "#ffffff",
              border: "none",
              borderRadius: "10px",
              fontSize: "16px",
              fontWeight: "600",
              cursor: loading ? "not-allowed" : "pointer",
              boxShadow: "0 5px 15px rgba(49, 91, 54, 0.18)",
            }}
          >
            {loading ? "Connecting to Paystack..." : "Pay ₦2,500"}
          </button>

          {message && (
            <p
              style={{
                color: "#b42318",
                fontSize: "13px",
                marginTop: "15px",
              }}
            >
              {message}
            </p>
          )}

          <div
            style={{
              marginTop: "30px",
              paddingTop: "23px",
              borderTop: "1px solid #eee9df",
            }}
          >
            <p
              style={{
                fontSize: "14px",
                fontWeight: "600",
                margin: "0 0 7px",
                color: "#26372b",
              }}
            >
              Need a little help?
            </p>

            <p
              style={{
                fontSize: "13px",
                color: "#788174",
                lineHeight: "1.6",
                margin: "0 0 14px",
              }}
            >
              Having trouble with payment or accessing your calculator?
              We're happy to help.
            </p>

            <a
              href="https://wa.me/2349065296865?text=Hello%2C%20I%20need%20help%20with%20my%20Pricing%20Profit%20Assistant%20account.%20Please%20assist%20me."
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-block",
                padding: "12px 20px",
                background: "#eaf0e8",
                color: "#315b36",
                textDecoration: "none",
                borderRadius: "8px",
                fontSize: "14px",
                fontWeight: "600",
              }}
            >
              Contact Support on WhatsApp
            </a>
          </div>

          <p
            style={{
              fontSize: "11px",
              color: "#a0a596",
              margin: "27px 0 0",
            }}
          >
            TheChioma.Eni | Business Growth Strategist
          </p>
        </div>
      </div>
    </main>
  );
}