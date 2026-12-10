
import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";
import { supabaseAdmin } from "./api/lib/supabaseAdmin";
import CalculatorClient from "./CalculatorClient";

export default async function HomePage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: customer, error } = await supabaseAdmin
    .from("Customers")
    .select("payment_status, access_expires_at")
    .eq("auth_user_id", user.id)
    .maybeSingle();

 if (error) {
 console.error(
  "SUPABASE CUSTOMER ERROR:",
  error.message,
  error.code,
  error.details,
  error.hint
);
  throw new Error("Unable to verify your access.");
}

  const hasActiveAccess =
    customer?.payment_status === "active" &&
    !!customer.access_expires_at &&
    new Date(customer.access_expires_at).getTime() > Date.now();

  if (!hasActiveAccess) {
    redirect("/payment");
  }

  return <CalculatorClient />;
}
