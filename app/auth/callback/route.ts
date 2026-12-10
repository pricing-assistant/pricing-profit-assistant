import { NextResponse } from "next/server";
import { createClient } from "../../supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/payment";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return NextResponse.redirect(
        new URL(next.startsWith("/") ? next : "/payment", origin)
      );
    }
  }

  return NextResponse.redirect(
    new URL("/login?error=confirmation_failed", origin)
  );
}