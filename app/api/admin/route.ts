import { createClient } from "../../supabase/server";
import { supabaseAdmin } from "../lib/supabaseAdmin";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return Response.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

   const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const userEmail = user.email?.trim().toLowerCase();
console.log("ADMIN ACCESS CHECK:", {
  adminEmailConfigured: Boolean(adminEmail),
  userEmailPresent: Boolean(userEmail),
  emailMatches: Boolean(
    adminEmail && userEmail && adminEmail === userEmail
  ),
});

if (
  !adminEmail ||
  !userEmail ||
  userEmail !== adminEmail
) {
  return Response.json(
    { error: "Access denied" },
    { status: 403 }
  );
}

    const now = new Date().toISOString();

    const { count: totalCustomers, error: customerError } =
      await supabaseAdmin
        .from("Customers")
        .select("id", { count: "exact", head: true });

    const { count: activeAccounts, error: activeError } =
      await supabaseAdmin
        .from("Customers")
        .select("id", { count: "exact", head: true })
        .eq("payment_status", "active")
        .gt("access_expires_at", now);

    const { count: expiredAccounts, error: expiredError } =
      await supabaseAdmin
        .from("Customers")
        .select("id", { count: "exact", head: true })
        .not("access_expires_at", "is", null)
        .lte("access_expires_at", now);

    const { data: payments, count: totalPayments, error: paymentError } =
      await supabaseAdmin
        .from("payments")
        .select("amount", { count: "exact" })
        .eq("payment_status", "success");

    if (
      customerError ||
      activeError ||
      expiredError ||
      paymentError
    ) {
      throw new Error("Unable to retrieve dashboard figures.");
    }

    const totalRevenue = (payments || []).reduce(
      (sum, payment) => sum + Number(payment.amount || 0),
      0
    );

    return Response.json({
      totalCustomers: totalCustomers || 0,
      totalPayments: totalPayments || 0,
      totalRevenue,
      activeAccounts: activeAccounts || 0,
      expiredAccounts: expiredAccounts || 0,
    });

  } catch (error) {
    console.error("Admin dashboard error:", error);

    return Response.json(
      { error: "Unable to load dashboard." },
      { status: 500 }
    );
  }
}