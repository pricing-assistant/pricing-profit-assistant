
import { createClient } from "@supabase/supabase-js";
import { supabaseAdmin } from "../lib/supabaseAdmin";

const supabaseAuth = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

export async function GET(request) {
  try {
    const authorization = request.headers.get("authorization");
    const token = authorization?.startsWith("Bearer ")
      ? authorization.slice(7)
      : null;

    if (!token) {
      return Response.json({ active: false }, { status: 401 });
    }

    const {
      data: { user },
      error: authError,
    } = await supabaseAuth.auth.getUser(token);

    if (authError || !user) {
      console.error("ACCESS AUTH ERROR:", authError?.message);
      return Response.json({ active: false }, { status: 401 });
    }

    const { data: customer, error } = await supabaseAdmin
      .from("Customers")
      .select("payment_status, access_expires_at")
      .eq("auth_user_id", user.id)
      .maybeSingle();

    if (error) throw error;

    const active =
      customer?.payment_status === "active" &&
      !!customer.access_expires_at &&
      new Date(customer.access_expires_at).getTime() > Date.now();

    return Response.json({ active });
  } catch (error) {
    console.error("Access status error:", error);

    return Response.json(
      { error: "Unable to check access." },
      { status: 500 }
    );
  }
}
