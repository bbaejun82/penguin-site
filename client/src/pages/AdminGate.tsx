import { FormEvent, useEffect, useState } from "react";
import Admin from "./Admin";

type SessionState = "checking" | "signed-in" | "signed-out";

export default function AdminGate() {
  const [session, setSession] = useState<SessionState>("checking");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const checkSession = async () => {
    try {
      const response = await fetch("/api/admin/session", { credentials: "include" });
      const result = await response.json();
      setSession(result.authenticated ? "signed-in" : "signed-out");
    } catch {
      setSession("signed-out");
      setError("서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.");
    }
  };

  useEffect(() => {
    void checkSession();
  }, []);

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "로그인에 실패했습니다.");
      setPassword("");
      setSession("signed-in");
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : "로그인에 실패했습니다.");
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST", credentials: "include" });
    setSession("signed-out");
  };

  if (session === "checking") {
    return <main className="min-h-screen flex items-center justify-center bg-[#f7f1e8] text-[#51483f]">관리자 인증 확인 중...</main>;
  }

  if (session === "signed-in") {
    return <><div className="flex justify-end bg-[#f7f1e8] px-5 pt-4"><button type="button" onClick={handleLogout} className="rounded border border-[#cfc4b6] px-4 py-2 text-sm text-[#51483f] hover:bg-white">로그아웃</button></div><Admin /></>;
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#f7f1e8] px-5 py-10">
      <form onSubmit={handleLogin} className="w-full max-w-sm rounded-lg border border-[#e4d9cb] bg-white p-8 shadow-sm">
        <p className="mb-2 text-xs tracking-[0.2em] text-[#9a8065]">PENGUIN KITCHEN</p>
        <h1 className="mb-2 text-2xl font-semibold text-[#3f352c]">관리자 로그인</h1>
        <p className="mb-6 text-sm text-[#817467]">관리자 비밀번호를 입력해 주세요.</p>
        <label htmlFor="admin-password" className="mb-2 block text-sm text-[#51483f]">비밀번호</label>
        <input id="admin-password" type="password" autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} required maxLength={256} className="mb-4 w-full rounded border border-[#d8cdbf] px-3 py-3 text-base outline-none focus:border-[#8b735b]" />
        {error && <p role="alert" className="mb-4 text-sm text-red-600">{error}</p>}
        <button type="submit" disabled={busy || !password} className="w-full rounded bg-[#51483f] px-4 py-3 text-sm font-medium text-white disabled:opacity-50">{busy ? "확인 중..." : "로그인"}</button>
        <a href="/" className="mt-5 block text-center text-sm text-[#817467] hover:underline">메인 페이지로 돌아가기</a>
      </form>
    </main>
  );
}
