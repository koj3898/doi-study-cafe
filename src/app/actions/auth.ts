"use server";

import { redirect } from "next/navigation";
import { childAuthEmail, childAuthPassword, isAllowedParentEmail, isValidPin, nicknameError, normalizeNickname } from "@/lib/auth/accounts";
import { getCurrentProfile } from "@/lib/auth/session";
import { createClient, createServiceClient } from "@/lib/db/server";

export type FormState = { error?: string; message?: string };

/** 아이 로그인: 별명 + PIN 4자리 */
export async function childSignIn(_prev: FormState, form: FormData): Promise<FormState> {
  const nickname = normalizeNickname(String(form.get("nickname") ?? ""));
  const pin = String(form.get("pin") ?? "");
  if (nicknameError(nickname) || !isValidPin(pin)) return { error: "별명과 숫자 4개를 다시 확인해 볼까?" };

  const admin = createServiceClient();
  const { data: kids } = await admin.from("profiles").select("id").eq("role", "child").eq("nickname", nickname).limit(2);
  if (!kids || kids.length !== 1) return { error: "별명과 숫자 4개를 다시 확인해 볼까?" };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: childAuthEmail((kids[0] as { id: string }).id),
    password: childAuthPassword(pin),
  });
  if (error) return { error: "별명과 숫자 4개를 다시 확인해 볼까?" };
  redirect("/");
}

/** 보호자 로그인 */
export async function parentSignIn(_prev: FormState, form: FormData): Promise<FormState> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: String(form.get("email") ?? "").trim(),
    password: String(form.get("password") ?? ""),
  });
  if (error) return { error: "이메일 또는 비밀번호를 확인해 주세요." };
  redirect("/parent");
}

/** 보호자 가입: PARENT_EMAILS 에 있는 이메일만 */
export async function parentSignUp(_prev: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  if (!isAllowedParentEmail(email, process.env.PARENT_EMAILS)) return { error: "등록된 보호자 이메일이 아닙니다." };
  if (password.length < 8) return { error: "비밀번호는 8자 이상으로 정해 주세요." };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error || !data.user) return { error: "가입하지 못했습니다. 잠시 뒤 다시 시도해 주세요." };

  const admin = createServiceClient();
  const { error: pErr } = await admin.from("profiles").upsert({ id: data.user.id, nickname: "보호자", role: "parent" });
  if (pErr) return { error: "프로필을 만들지 못했습니다." };
  return data.session ? redirect("/parent") : { message: "확인 메일을 보냈습니다. 메일의 링크를 누른 뒤 로그인해 주세요." };
}

/** 보호자가 아이 계정 만들기: 별명 + PIN */
export async function createChild(_prev: FormState, form: FormData): Promise<FormState> {
  const me = await getCurrentProfile();
  if (!me || me.profile.role !== "parent") return { error: "보호자로 로그인해 주세요." };

  const nickname = normalizeNickname(String(form.get("nickname") ?? ""));
  const pin = String(form.get("pin") ?? "");
  const nickErr = nicknameError(nickname);
  if (nickErr) return { error: nickErr };
  if (!isValidPin(pin)) return { error: "PIN은 숫자 4자리로 정해 주세요." };

  const admin = createServiceClient();
  const { data: same } = await admin.from("profiles").select("id").eq("role", "child").eq("nickname", nickname).limit(1);
  if (same && same.length > 0) return { error: "이미 쓰는 별명입니다. 다른 별명을 정해 주세요." };

  const id = crypto.randomUUID();
  const { data: created, error } = await admin.auth.admin.createUser({
    id,
    email: childAuthEmail(id),
    password: childAuthPassword(pin),
    email_confirm: true,
  });
  if (error || !created.user) return { error: "아이 계정을 만들지 못했습니다." };

  const { error: pErr } = await admin
    .from("profiles")
    .insert({ id: created.user.id, nickname, role: "child", guardian_id: me.profile.id });
  if (pErr) {
    await admin.auth.admin.deleteUser(created.user.id);
    return { error: "아이 계정을 만들지 못했습니다." };
  }
  return { message: `'${nickname}' 계정을 만들었습니다.` };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
