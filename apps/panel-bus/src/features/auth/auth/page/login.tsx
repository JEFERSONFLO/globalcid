import { useState } from "react";
import {
  ArrowUpRight,
  BusFront,
  MapPin,
  Moon,
  Route,
  Sun,
  TicketCheck,
} from "lucide-react";
import FormLogin from "../components/form/form.login";
import { useLogin } from "../hooks/useLogin";

interface LoginProps {
  toggleTheme: () => void;
  mode: "light" | "dark";
}

export default function LoginPage({ toggleTheme, mode }: LoginProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember_session, setRememberSession] = useState(false);
  const { handleLogin, loading, errorMessage: error } = useLogin();
  const darkMode = mode === "dark";

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    await handleLogin({ email, password, remember_session });
  };

  return (
    <main className={`relative min-h-screen overflow-hidden select-none ${darkMode ? "bg-[#101817] text-stone-100" : "bg-[#f7f5ef] text-stone-900"}`}>
      {/* Identidad propia para las empresas de transporte. Sin cambios en autenticación. */}
      <div className="grid min-h-screen lg:grid-cols-[minmax(0,1fr)_minmax(440px,0.83fr)]">
        <section className="relative flex min-h-[380px] flex-col overflow-hidden bg-[#163b35] px-7 pb-9 pt-8 text-white sm:px-12 lg:min-h-screen lg:px-16 lg:pb-14 lg:pt-12">
          <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-40 h-[620px] w-[620px] rounded-full border border-white/10" />
          <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-20 h-[440px] w-[440px] rounded-full border border-white/10" />
          <div aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 h-64 w-full bg-gradient-to-t from-[#0c2b28] to-transparent" />

          <div className="relative z-10 flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f6bd61] text-[#183b34] shadow-lg shadow-black/10">
              <BusFront size={27} strokeWidth={2.2} />
            </span>
            <div>
              <p className="text-xl font-extrabold tracking-tight">GLOBALCID <span className="text-[#f6bd61]">BUS</span></p>
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-emerald-100/65">Portal de operadores</p>
            </div>
          </div>

          <div className="relative z-10 mt-12 max-w-xl lg:mt-auto lg:mb-12">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#f6bd61]/40 bg-[#f6bd61]/10 px-4 py-2 text-xs font-semibold tracking-wide text-[#f7cc88]">
              <span className="h-2 w-2 rounded-full bg-[#f6bd61]" />
              Gestión para empresas de transporte
            </div>
            <h1 className="max-w-[600px] text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl xl:text-6xl">
              Tu operación, <span className="text-[#f6bd61]">siempre en movimiento.</span>
            </h1>
            <p className="mt-6 max-w-lg text-base leading-relaxed text-emerald-50/75 sm:text-lg">
              Un espacio exclusivo para organizar tus rutas, gestionar viajes y mantener tu operación conectada.
            </p>
          </div>

          <div className="relative z-10 hidden items-center gap-3 lg:flex">
            <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-5 py-4 backdrop-blur-sm">
              <Route className="text-[#f6bd61]" size={23} />
              <div><p className="text-sm font-bold">Rutas</p><p className="text-xs text-emerald-100/70">Organiza recorridos</p></div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-5 py-4 backdrop-blur-sm">
              <TicketCheck className="text-[#f6bd61]" size={23} />
              <div><p className="text-sm font-bold">Viajes</p><p className="text-xs text-emerald-100/70">Gestiona operaciones</p></div>
            </div>
          </div>
          <div aria-hidden="true" className="absolute bottom-28 right-[-50px] hidden opacity-10 xl:block">
            <BusFront size={270} strokeWidth={1} />
          </div>
        </section>

        <section className="relative flex min-h-[600px] items-center justify-center px-5 py-16 sm:px-10 lg:py-12">
          <button
            type="button"
            onClick={toggleTheme}
            className={`absolute right-6 top-6 flex h-11 w-11 items-center justify-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 ${darkMode ? "border-stone-700 bg-stone-800 hover:bg-stone-700" : "border-stone-200 bg-white hover:bg-amber-50"}`}
            aria-label={darkMode ? "Activar modo claro" : "Activar modo oscuro"}
          >
            {darkMode ? <Sun size={19} /> : <Moon size={19} />}
          </button>

          <div className="w-full max-w-[430px]">
            <div className="mb-8 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#b27a24]">
              <MapPin size={16} /> Acceso de empresas
            </div>
            <h2 className="text-4xl font-extrabold tracking-tight sm:text-5xl">Bienvenido de nuevo<span className="text-[#e3a342]">.</span></h2>
            <p className={`mt-4 text-base leading-relaxed ${darkMode ? "text-stone-400" : "text-stone-500"}`}>
              Ingresa a tu cuenta para continuar gestionando tu empresa.
            </p>

            <div className={`mt-9 rounded-[28px] border p-6 shadow-xl sm:p-8 ${darkMode ? "border-stone-700 bg-[#192320] shadow-black/20" : "border-[#e9e5dc] bg-white shadow-stone-200/60"}`}>
              <FormLogin
                email={email}
                setEmail={setEmail}
                remember_session={remember_session}
                setRememberSession={setRememberSession}
                password={password}
                setPassword={setPassword}
                handleSubmit={handleSubmit}
                loading={loading}
                error={error}
                darkMode={darkMode}
              />
            </div>
            <div className={`mt-7 flex items-center justify-center gap-2 text-xs ${darkMode ? "text-stone-500" : "text-stone-500"}`}>
              <span>Acceso exclusivo para operadores autorizados</span>
              <ArrowUpRight size={14} />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
