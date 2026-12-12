import Link from "next/link";
import { ChildLoginForm } from "@/components/home/ChildLoginForm";

export const metadata = { title: "로그인 | DOI STUDY CAFE" };

export default function LoginPage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 p-8">
      <h1 className="text-3xl font-bold">DOI STUDY CAFE</h1>
      <ChildLoginForm />
      <Link href="/parent" className="min-h-12 px-4 py-3 text-lg text-ink-soft underline">
        보호자 로그인
      </Link>
    </main>
  );
}
