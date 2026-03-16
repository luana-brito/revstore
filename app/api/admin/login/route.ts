import { NextRequest } from "next/server";
import { loginAdmin } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const email = body.email ?? "";
  const password = body.password ?? "";
  const ok = await loginAdmin(email, password);
  return Response.json({ ok });
}
