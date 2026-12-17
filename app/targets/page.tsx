
import { redirect } from "next/navigation";
import { createClient } from "../supabase/server";
import { supabaseAdmin } from "../api/lib/supabaseAdmin";
import TargetsClient from "./TargetsClient";

export default async function TargetsPage() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data: customer, error } = await supabaseAdmin
    .from("Customers")
    .select("payment_status, access_expires_at")
    .eq("auth_user_id", user.id)
    .maybeSingle();

  if (error) {
    throw new Error("Unable to verify customer access.");
  }

  const active =
    customer?.payment_status === "active" &&
    !!customer.access_expires_at &&
    new Date(customer.access_expires_at).getTime() > Date.now();

  if (!active) {
    redirect("/payment");
  }

  return <TargetsClient />;
}
