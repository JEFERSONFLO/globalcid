import { ArrowLeft, KeyRound, LockKeyhole, SunMoon } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";
import {
  getRecoveryError,
  isRecoveryCodeValid,
  isRecoveryPasswordValid,
} from "../services/recovery.contract";
import {
  resetRecoveryPassword,
  validateRecoveryCode,
} from "../services/recovery.service";

interface ResetPasswordPageProps {
  toggleTheme: () => void;
  mode: "light" | "dark";
}

export default function ResetPasswordPage({
  toggleTheme,
  mode,
}: ResetPasswordPageProps) {
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const darkMode = mode === "dark";

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!isRecoveryCodeValid(code)) {
      setError("Ingresa el código de seis dígitos recibido por correo.");
      return;
    }
    if (!isRecoveryPasswordValid(password, confirmation)) {
      setError("La contraseña debe tener al menos ocho caracteres y coincidir con la confirmación.");
      return;
    }

    setLoading(true);
    try {
      await validateRecoveryCode(code);
      await resetRecoveryPassword(code, password);
      navigate("/login", { replace: true });
    } catch (requestError) {
      setError(getRecoveryError(requestError));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className={`min-h-screen flex items-center justify-center px-6 py-10 ${darkMode ? "bg-slate-950 text-slate-100" : "bg-slate-100 text-slate-900"}`}>
      <button onClick={toggleTheme} className="fixed bottom-5 right-5 rounded-full border border-current p-3" aria-label="Cambiar tema"><SunMoon size={18} /></button>
      <section className={`w-full max-w-md rounded-3xl border p-8 shadow-2xl ${darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}`}>
        <button onClick={() => navigate("/recover")} className="mb-6 flex items-center gap-2 text-sm text-blue-600 hover:underline"><ArrowLeft size={18} /> Solicitar otro código</button>
        <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white"><LockKeyhole size={28} /></div>
        <h1 className="text-3xl font-bold">Nueva contraseña</h1>
        <p className="mt-2 text-sm opacity-70">Valida el código recibido y define tu nueva contraseña.</p>
        {error && <p className="mt-5 rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <form onSubmit={submit} className="mt-6 space-y-5">
          <label className="block text-sm font-medium">Código de recuperación
            <span className="relative mt-2 block"><KeyRound size={18} className="absolute left-4 top-1/2 -translate-y-1/2 opacity-60" /><input className={`w-full rounded-xl border py-3 pl-11 pr-4 text-center tracking-[0.35em] ${darkMode ? "bg-slate-800 border-slate-700" : "bg-white border-slate-300"}`} value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" maxLength={6} required disabled={loading} /></span>
          </label>
          <label className="block text-sm font-medium">Nueva contraseña
            <input className={`mt-2 w-full rounded-xl border px-4 py-3 ${darkMode ? "bg-slate-800 border-slate-700" : "bg-white border-slate-300"}`} type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" minLength={8} required disabled={loading} />
          </label>
          <label className="block text-sm font-medium">Confirmar contraseña
            <input className={`mt-2 w-full rounded-xl border px-4 py-3 ${darkMode ? "bg-slate-800 border-slate-700" : "bg-white border-slate-300"}`} type="password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} autoComplete="new-password" minLength={8} required disabled={loading} />
          </label>
          <button className="w-full rounded-xl bg-blue-600 py-3 font-semibold text-white disabled:opacity-50" disabled={loading} type="submit">{loading ? "Actualizando..." : "Cambiar contraseña"}</button>
        </form>
      </section>
    </main>
  );
}
