import { useState } from "react";
import { Cpu, Database, Shield, SunMoon, Zap } from "lucide-react";
import FormLogin from "../components/form/form.login";
import { useLogin } from "../hooks/useLogin";
import { getLoginError } from "../service/auth.contract";

interface LoginProps {
  toggleTheme: () => void;
  mode: "light" | "dark";
}

export default function LoginPage({ toggleTheme, mode }: LoginProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember_session, setRememberSession] = useState(false);
  const [verificationCode, setVerificationCode] = useState("");
  const [verificationRequired, setVerificationRequired] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { handleLoginAsync, loading, resetLogin } = useLogin();

  const darkMode = mode === "dark";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      const response = await handleLoginAsync({
        email,
        password,
        remember_session,
        verification_code: verificationRequired
          ? verificationCode
          : undefined,
      });

      if (response?.data?.message === "Admin logged in") {
        window.location.reload();
      }
    } catch (requestError) {
      const loginError = getLoginError(requestError);

      if (loginError.code === "LOGIN_VERIFICATION_REQUIRED") {
        setVerificationRequired(true);
        setVerificationCode("");
        return;
      }

      setError(loginError.message);
    }
  };

  const handleCancelVerification = () => {
    setVerificationRequired(false);
    setVerificationCode("");
    setError(null);
    resetLogin();
  };

  return (
    <div
      className={`
        min-h-screen flex select-none
        ${darkMode ? "bg-slate-950" : "bg-slate-100"}
      `}
    >
      {/* Theme Toggle Button */}
      <button
        onClick={toggleTheme}
        className="
          fixed bottom-5 right-5 z-50
          p-3 rounded-full
          backdrop-blur-md
          border border-current
          shadow-lg
          text-current
        "
        aria-label="Cambiar tema"
      >
        <SunMoon size={18} />
      </button>

      {/* Left Panel - Hidden on mobile */}
      <div
        className="
          hidden lg:flex lg:w-1/2
          relative overflow-hidden
          bg-gradient-to-br from-slate-950 via-blue-900 to-indigo-900
          p-16 flex-col justify-between
          text-white
        "
      >
        <div>
          <div className="w-20 h-20 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center mb-8">
            <Cpu size={40} className="text-white" />
          </div>

          <p className="mb-3 text-sm font-semibold tracking-[0.22em] uppercase text-blue-200">
            GLOBALCID · Administración
          </p>
          <h1 className="text-5xl font-bold leading-tight text-white">
            Panel Administrativo
          </h1>

          <p className="mt-4 text-lg max-w-md text-white/90">
            Control centralizado de usuarios, empresas,
            operaciones y reportes de GLOBALCID.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-6">
          {[
            { icon: Shield, title: "Accesos", desc: "Administración de roles y permisos." },
            { icon: Database, title: "Información", desc: "Consulta y control de datos." },
            { icon: Zap, title: "Operaciones", desc: "Supervisión de actividad del sistema." },
            { icon: Cpu, title: "Plataforma", desc: "Herramientas de gestión GLOBALCID." },
          ].map((item, idx) => (
            <div key={idx} className="bg-white/10 border border-white/10 rounded-xl p-5 backdrop-blur-sm">
              <item.icon className="mb-3 text-white" />
              <h3 className="font-semibold text-white">{item.title}</h3>
              <p className="text-sm text-white/80 mt-2">{item.desc}</p>
            </div>
          ))}
        </div>

        {/* Decorative blobs */}
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-blue-400/5 blur-3xl" />
      </div>

      {/* Right Panel - Form */}
      <div className="flex-1 flex items-center justify-center px-6 py-10">
        <div
          className={`
            w-full max-w-md
            rounded-3xl border backdrop-blur-xl p-8 shadow-2xl
            ${darkMode ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200"}
          `}
        >
          {/* Mobile header */}
          <div className="text-center mb-8 lg:hidden">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-blue-600 flex items-center justify-center">
              <Cpu size={28} className="text-white" />
            </div>
            <h1 className="text-2xl font-bold">GLOBALCID Admin</h1>
            <p className="opacity-70 mt-2">Acceso administrativo</p>
          </div>

          {/* Form header */}
          <div className="mb-8">
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-blue-500">
              Acceso de administradores
            </p>
            <h2 className="text-3xl font-bold">
              {verificationRequired ? "Verificar acceso" : "Iniciar sesión"}
            </h2>
            <p className="mt-2 opacity-70">
              {verificationRequired
                ? "Ingresa el código de seis dígitos enviado a tu correo"
                : "Ingresa tus credenciales para continuar"}
            </p>
          </div>

          <FormLogin
            email={email}
            setEmail={setEmail}
            remember_session={remember_session}
            setRememberSession={setRememberSession}
            password={password}
            setPassword={setPassword}
            verificationRequired={verificationRequired}
            verificationCode={verificationCode}
            setVerificationCode={setVerificationCode}
            onCancelVerification={handleCancelVerification}
            handleSubmit={handleSubmit}
            loading={loading}
            error={error}
            darkMode={darkMode}
          />
        </div>
      </div>
    </div>
  );
}
