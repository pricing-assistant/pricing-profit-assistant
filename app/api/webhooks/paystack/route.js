
import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { supabaseAdmin } from "../../lib/supabaseAdmin";

export async function POST(request) {
  try {
    console.log("PAYSTACK WEBHOOK RECEIVED");

    const rawBody = await request.text();
    const signature = request.headers.get("x-paystack-signature");
    const secret = process.env.PAYSTACK_SECRET_KEY;

    if (!secret || !signature) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    if (!/^[a-f0-9]{128}$/i.test(signature)) {
      return NextResponse.json(
        { message: "Invalid signature" },
        { status: 401 }
      );
    }

    const expectedSignature = crypto
      .createHmac("sha512", secret)
      .update(rawBody)
      .digest("hex");

    const received = Buffer.from(signature, "hex");
    const expected = Buffer.from(expectedSignature, "hex");

    if (
      received.length !== expected.length ||
      !crypto.timingSafeEqual(received, expected)
    ) {
      return NextResponse.json(
        { message: "Invalid signature" },
        { status: 401 }
      );
    }

    let event;

    try {
      event = JSON.parse(rawBody);
    } catch {
      return NextResponse.json(
        { message: "Invalid JSON payload" },
        { status: 400 }
      );
    }

    if (event.event !== "charge.success") {
      return NextResponse.json({ received: true });
    }

    const reference = event.data?.reference;

    if (!reference) {
      return NextResponse.json(
        { message: "Missing reference" },
        { status: 400 }
      );
    }

    const verificationResponse = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        headers: {
          Authorization: `Bearer ${secret}`,
        },
        cache: "no-store",
      }
    );

    if (!verificationResponse.ok) {
      return NextResponse.json(
        { message: "Payment verification failed" },
        { status: 500 }
      );
    }

    const verification = await verificationResponse.json();
    const payment = verification.data;

    if (
      !verification.status ||
      !payment ||
      payment.status !== "success" ||
      payment.amount !== 250000 ||
      payment.currency !== "NGN" ||
      payment.reference !== reference
    ) {
      return NextResponse.json(
        { message: "Invalid payment details" },
        { status: 400 }
      );
    }

    const userId = payment.metadata?.user_id;
    const email = payment.customer?.email?.toLowerCase();

    if (!userId || !email) {
      return NextResponse.json(
        { message: "Missing customer details" },
        { status: 400 }
      );
    }

    const { data: customer, error: customerError } =
      await supabaseAdmin
        .from("Customers")
        .select("id, email")
        .eq("auth_user_id", userId)
        .maybeSingle();

    if (customerError) {
      throw customerError;
    }

    if (!customer || customer.email?.toLowerCase() !== email) {
      return NextResponse.json(
        { message: "Customer not found" },
        { status: 500 }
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

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Paystack webhook error:", error);

    return NextResponse.json(
      { message: "Webhook processing failed" },
      { status: 500 }
    );
  }
}