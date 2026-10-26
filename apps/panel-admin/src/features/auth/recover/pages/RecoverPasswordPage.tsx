import { ArrowLeft, Mail, SunMoon } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";
import { getRecoveryError } from "../services/recovery.contract";
import { requestRecoveryCode } from "../services/recovery.service";

interface RecoverPasswordPageProps {
  toggleTheme: () => void;
  mode: "light" | "dark";
}

export default function RecoverPasswordPage({
  toggleTheme,
  mode,
}: RecoverPasswordPageProps) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const darkMode = mode === "dark";

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await requestRecoveryCode(email);
      setSent(true);
    } catch (requestError) {
      setError(getRecoveryError(requestError));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className={`min-h-screen flex items-center justify-center px-6 py-10 ${darkMode ? "bg-slate-950 text-slate-100" : "bg-slate-100 text-slate-900"}`}>
      <button onClick={toggleTheme} className="fixed bottom-5 right-5 rounded-full border border-current p-3" aria-label="Cambiar tema">
        <SunMoon size={18} />
      </button>
      <section className={`w-full max-w-md rounded-3xl border p-8 shadow-2xl ${darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}`}>
        <button onClick={() => navigate("/login")} className="mb-6 flex items-center gap-2 text-sm text-blue-600 hover:underline">
          <ArrowLeft size={18} /> Volver al inicio de sesión
        </button>
        <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white"><Mail size={28} /></div>
        <h1 className="text-3xl font-bold">Recuperar contraseña</h1>
        {!sent ? (
          <>
            <p className="mt-2 text-sm opacity-70">Ingresa tu correo y, si corresponde a una cuenta staff, recibirás un código de recuperación.</p>
            {error && <p className="mt-5 rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            <form onSubmit={submit} className="mt-6 space-y-5">
              <label className="block text-sm font-medium">Correo electrónico
                <input className={`mt-2 w-full rounded-xl border px-4 py-3 ${darkMode ? "bg-slate-800 border-slate-700" : "bg-white border-slate-300"}`} type="email" value={email} onChange={(event) => setEmail(event.target.value)} required autoComplete="email" disabled={loading} />
              </label>
              <button className="w-full rounded-xl bg-blue-600 py-3 font-semibold text-white disabled:opacity-50" disabled={loading} type="submit">
                {loading ? "Enviando..." : "Enviar código"}
              </button>
            </form>
          </>
        ) : (
          <div className="mt-5 space-y-5">
            <p className="rounded-xl border border-green-300 bg-green-50 p-3 text-sm text-green-800">Si el correo corresponde a una cuenta staff, enviamos un código de seis dígitos.</p>
            <button onClick={() => navigate("/reset-password")} className="w-full rounded-xl bg-blue-600 py-3 font-semibold text-white">Continuar</button>
          </div>
        )}
      </section>
    </main>
  );
}
