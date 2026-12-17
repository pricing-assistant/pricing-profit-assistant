
import { supabaseAdmin } from "../../lib/supabaseAdmin";
import { createClient } from "../../../supabase/server";

export async function GET(request) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return Response.redirect(
        new URL("/payment?error=authentication_required", request.url)
      );
    }

    const { searchParams } = new URL(request.url);
    const reference = searchParams.get("reference");

    if (!reference) {
      return Response.redirect(
        new URL("/payment?error=missing_reference", request.url)
      );
    }

    const response = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        },
      }
    );

    const result = await response.json();
    const payment = result.data;

    if (
      !response.ok ||
      !result.status ||
      payment?.status !== "success" ||
      payment.reference !== reference ||
      Number(payment.amount) !== 250000 ||
      payment.currency !== "NGN"
    ) {
      return Response.redirect(
        new URL("/payment?error=payment_not_confirmed", request.url)
      );
    }

    const userId = payment.metadata?.user_id;

    if (!userId) {
      return Response.redirect(
        new URL("/payment?error=customer_not_identified", request.url)
      );
    }

    if (user.id !== userId) {
      return Response.redirect(
        new URL("/payment?error=customer_mismatch", request.url)
      );
    }

    const paymentEmail = payment.customer?.email?.toLowerCase();

    const { data: customer, error: customerError } =
      await supabaseAdmin
        .from("Customers")
        .select("id, email, access_expires_at")
        .eq("auth_user_id", userId)
        .single();

    if (
      customerError ||
      !customer ||
      !paymentEmail ||
      customer.email?.toLowerCase() !== paymentEmail
    ) {
      return Response.redirect(
        new URL("/payment?error=customer_not_found", request.url)
      );
    }

    const { error: activationError } = await supabaseAdmin.rpc(
      "activate_customer_payment",
      {
        p_customer_id: customer.id,
        p_reference: reference,
        p_amount: 2500,
        p_provider: "Paystack",
        p_currency: "NGN",
      }
    );

    if (activationError) {
      throw activationError;
    }

    return Response.redirect(new URL("/", request.url));
  } catch (error) {
    console.error("Paystack verification error:", error);

    return Response.redirect(
      new URL("/payment?error=verification_failed", request.url)
    );
  }
}
