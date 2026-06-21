"use server";

import { cookies } from "next/headers";
import crypto from "crypto";
import { redirect } from "next/navigation";

export type ActionState =
  | {
      error?: string;
      success?: boolean;
    }
  | undefined;

export async function loginAction(
  prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const username = formData.get("username")?.toString().trim();
  const password = formData.get("password")?.toString();

  if (!username || !password) {
    return { error: "Por favor, ingresa tu usuario y contraseña." };
  }

  const expectedUser = process.env.ADMIN_USERNAME || "admin";
  const expectedPass = process.env.ADMIN_PASSWORD || "adminpassword";

  if (username !== expectedUser || password !== expectedPass) {
    return { error: "Usuario o contraseña incorrectos." };
  }

  const credentials = `${expectedUser}:${expectedPass}`;
  const hash = crypto.createHash("sha256").update(credentials).digest("hex");

  const cookieStore = await cookies();
  cookieStore.set("admin_session", hash, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 1 week
  });

  redirect("/admin");
}

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete("admin_session");
  redirect("/admin/login");
}
