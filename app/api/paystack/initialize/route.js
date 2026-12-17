
import { supabaseAdmin } from "../../lib/supabaseAdmin";

export async function POST(request) {
  try {
    const authorization = request.headers.get("authorization");
    const token = authorization?.startsWith("Bearer ")
      ? authorization.slice(7)
      : null;

    if (!token) {
      return Response.json(
        { error: "Please log in first." },
        { status: 401 }
      );
    }

    const {
      data: { user },
      error: authError,
    } = await supabaseAdmin.auth.getUser(token);

    if (authError || !user || !user.email) {
      return Response.json(
        { error: "Your session is invalid. Please log in again." },
        { status: 401 }
      );
    }

    const paystackResponse = await fetch(
      "https://api.paystack.co/transaction/initialize",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: user.email,
          amount: 250000,
          currency: "NGN",
          metadata: {
            user_id: user.id,
          },
          callback_url: `${new URL(request.url).origin}/api/paystack/verify`,
        }),
      }
    );

    const result = await paystackResponse.json();

    if (
      !paystackResponse.ok ||
      !result.status ||
      !result.data?.authorization_url ||
      !result.data?.reference
    ) {
      console.error("PAYSTACK INITIALIZATION FAILED");

      return Response.json(
        { error: result.message || "Could not start payment." },
        { status: 400 }
      );
    }

    return Response.json({
      authorization_url: result.data.authorization_url,
      reference: result.data.reference,
    });
  } catch (error) {
    console.error("Payment initialization error:", error);

    return Response.json(
      { error: "Something went wrong while starting payment." },
      { status: 500 }
    );
  }
}
