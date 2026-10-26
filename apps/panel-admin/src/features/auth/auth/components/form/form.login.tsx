import { Eye, EyeClosed, KeyRound, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";
import {
    getLoginFormVisibility,
    LOGIN_VERIFICATION_NOTICE,
} from "../../service/auth.contract";

interface FormLoginProps {
    email: string;
    setEmail: (email: string) => void;
    password: string;
    setPassword: (password: string) => void;
    verificationRequired: boolean;
    verificationCode: string;
    setVerificationCode: (verificationCode: string) => void;
    onCancelVerification: () => void;
    remember_session: boolean;
    setRememberSession: (remember_session: boolean) => void;
    handleSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
    loading: boolean;
    error: string | null;
    darkMode: boolean;
}

const FormLogin = ({
    email,
    setEmail,
    password,
    setPassword,
    verificationRequired,
    verificationCode,
    setVerificationCode,
    onCancelVerification,
    remember_session,
    setRememberSession,
    handleSubmit,
    loading,
    error,
    darkMode,
}: FormLoginProps) => {
    const [showPassword, setShowPassword] = useState(false);
    const navigate = useNavigate();
    const { showCredentials, showVerification } =
        getLoginFormVisibility(verificationRequired);

    const handleRecoverClick = () => {
        navigate("/recover");
    };

    return (
        <div className="w-full">
            {showVerification && (
                <div
                    className={`
                        mb-4 p-4 rounded-2xl flex gap-3 border
                        ${darkMode
                            ? "bg-blue-950/40 border-blue-800 text-blue-100"
                            : "bg-blue-50 border-blue-200 text-blue-800"
                        }
                    `}
                    role="status"
                >
                    <ShieldCheck size={22} className="mt-0.5 flex-shrink-0" />
                    <div>
                        <p className="text-sm font-semibold">Verificación de seguridad</p>
                        <p className="mt-1 text-sm opacity-90">
                            {LOGIN_VERIFICATION_NOTICE}
                        </p>
                    </div>
                </div>
            )}

            {/* Error Alert */}
            {error && (
                <div
                    className={`
                        mb-4 p-3 rounded-2xl flex items-center border
                        animate-in fade-in duration-300
                        ${darkMode
                            ? 'bg-red-950/50 border-red-800 text-red-200'
                            : 'bg-red-50 border-red-200 text-red-700'
                        }
                    `}
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width={20}
                        height={20}
                        viewBox="0 0 20 20"
                        fill="currentColor"
                        className="mr-2 flex-shrink-0"
                    >
                        <path
                            fillRule="evenodd"
                            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                            clipRule="evenodd"
                        />
                    </svg>
                    <span className="text-sm font-medium">{error}</span>
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
                {showCredentials && (
                    <>
                        {/* Email Field */}
                        <div className="flex flex-col gap-1">
                    <label
                        htmlFor="email"
                        className={`
                            text-sm font-medium mb-1 transition-colors
                            ${darkMode ? 'text-slate-300' : 'text-slate-700'}
                        `}
                    >
                        Correo electrónico
                    </label>
                    <input
                        id="email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="tu@email.com"
                        disabled={loading || verificationRequired}
                        className={`
                            w-full px-4 py-2.5 rounded-xl border transition-all duration-200
                            focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                            disabled:opacity-50 disabled:cursor-not-allowed
                            ${darkMode
                                ? 'bg-slate-800 border-slate-700 text-slate-100 placeholder:text-slate-500'
                                : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400'
                            }
                            hover:border-blue-400
                        `}
                    />
                        </div>

                        {/* Password Field */}
                        <div className="flex flex-col gap-1">
                    <label
                        htmlFor="password"
                        className={`
                            text-sm font-medium mb-1 transition-colors
                            ${darkMode ? 'text-slate-300' : 'text-slate-700'}
                        `}
                    >
                        Contraseña
                    </label>
                    <div className="relative">
                        <input
                            id="password"
                            type={showPassword ? "text" : "password"}
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            disabled={loading || verificationRequired}
                            className={`
                                w-full px-4 py-2.5 pr-12 rounded-xl border transition-all duration-200
                                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                                disabled:opacity-50 disabled:cursor-not-allowed
                                ${darkMode
                                    ? 'bg-slate-800 border-slate-700 text-slate-100 placeholder:text-slate-500'
                                    : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400'
                                }
                                hover:border-blue-400
                            `}
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className={`
                                absolute right-3 top-1/2 -translate-y-1/2
                                p-1 rounded-md transition-colors
                                ${darkMode
                                    ? 'text-slate-400 hover:text-slate-200'
                                    : 'text-slate-500 hover:text-slate-700'
                                }
                                focus:outline-none focus:ring-2 focus:ring-blue-500
                            `}
                            aria-label="toggle password visibility"
                        >
                            {showPassword ? <EyeClosed size={18} /> : <Eye size={18} />}
                        </button>
                    </div>
                        </div>
                    </>
                )}

                {showVerification && (
                    <div className="flex flex-col gap-1">
                        <label
                            htmlFor="verification-code"
                            className={`
                                text-sm font-medium mb-1
                                ${darkMode ? "text-slate-300" : "text-slate-700"}
                            `}
                        >
                            Código de verificación
                        </label>
                        <div className="relative">
                            <KeyRound
                                size={18}
                                className={`
                                    absolute left-4 top-1/2 -translate-y-1/2
                                    ${darkMode ? "text-slate-400" : "text-slate-500"}
                                `}
                            />
                            <input
                                id="verification-code"
                                type="text"
                                inputMode="numeric"
                                autoComplete="one-time-code"
                                pattern="[0-9]{6}"
                                maxLength={6}
                                required
                                autoFocus
                                value={verificationCode}
                                onChange={(event) =>
                                    setVerificationCode(
                                        event.target.value.replace(/\D/g, "").slice(0, 6),
                                    )
                                }
                                placeholder="000000"
                                disabled={loading}
                                aria-describedby="verification-code-help"
                                className={`
                                    w-full pl-11 pr-4 py-2.5 rounded-xl border
                                    text-center text-lg font-semibold tracking-[0.35em]
                                    focus:outline-none focus:ring-2 focus:ring-blue-500
                                    disabled:opacity-50 disabled:cursor-not-allowed
                                    ${darkMode
                                        ? "bg-slate-800 border-slate-700 text-slate-100 placeholder:text-slate-500"
                                        : "bg-white border-slate-300 text-slate-900 placeholder:text-slate-400"
                                    }
                                `}
                            />
                        </div>
                        <p
                            id="verification-code-help"
                            className={`text-xs ${darkMode ? "text-slate-400" : "text-slate-500"}`}
                        >
                            El código vence después de 15 minutos.
                        </p>
                    </div>
                )}

                {/* Remember + Forgot password */}
                {showCredentials && (
                    <div className="flex justify-between">
                        <label className="flex items-center gap-2 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={remember_session}
                            onChange={(e) => setRememberSession(e.target.checked)}
                            disabled={loading || verificationRequired}
                            className={`
                                w-4 h-4 rounded border transition-colors
                                focus:ring-2 focus:ring-blue-500 focus:ring-offset-0
                                ${darkMode
                                    ? 'bg-slate-800 border-slate-600 checked:bg-blue-600'
                                    : 'bg-white border-slate-300 checked:bg-blue-600'
                                }
                            `}
                        />
                        <span className={`
                            text-sm transition-colors
                            ${darkMode ? 'text-slate-400' : 'text-slate-600'}
                        `}>
                            Recordar sesión
                        </span>
                        </label>
                        <button
                            onClick={handleRecoverClick}
                            type="button"
                            className={`
                                text-sm font-medium transition-all duration-200
                                hover:underline focus:outline-none focus:ring-2 focus:ring-blue-500 rounded
                                ${darkMode
                                    ? 'text-blue-400 hover:text-blue-300'
                                    : 'text-blue-600 hover:text-blue-700'
                                }
                            `}
                        >
                            ¿Olvidaste tu contraseña?
                        </button>
                    </div>
                )}

                {/* Submit Button */}
                <button
                    type="submit"
                    disabled={
                        loading ||
                        (verificationRequired && verificationCode.length !== 6)
                    }
                    className={`
                        w-full py-2.5 px-4 rounded-xl font-semibold text-white
                        transition-all duration-200 transform
                        focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
                        disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none
                        ${loading
                            ? 'bg-blue-400 cursor-not-allowed'
                            : 'bg-blue-600 hover:bg-blue-700 hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0'
                        }
                    `}
                >
                    {loading ? (
                        <span className="flex items-center justify-center gap-2">
                            <svg
                                className="animate-spin h-5 w-5"
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                            >
                                <circle
                                    className="opacity-25"
                                    cx="12"
                                    cy="12"
                                    r="10"
                                    stroke="currentColor"
                                    strokeWidth="4"
                                />
                                <path
                                    className="opacity-75"
                                    fill="currentColor"
                                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                />
                            </svg>
                            {verificationRequired ? "Validando código..." : "Verificando..."}
                        </span>
                    ) : (
                        verificationRequired ? "Verificar e iniciar sesión" : "Iniciar sesión"
                    )}
                </button>

                {showVerification && (
                    <button
                        type="button"
                        onClick={onCancelVerification}
                        disabled={loading}
                        className={`
                            w-full py-2.5 px-4 rounded-xl font-medium border
                            transition-colors disabled:opacity-50
                            ${darkMode
                                ? "border-slate-700 text-slate-300 hover:bg-slate-800"
                                : "border-slate-300 text-slate-700 hover:bg-slate-50"
                            }
                        `}
                    >
                        Volver al inicio de sesión
                    </button>
                )}
            </form>

            {/* Footer */}
            <footer className="mt-6 text-center">
                <p className={`
                    text-xs transition-colors
                    ${darkMode ? 'text-slate-500' : 'text-slate-400'}
                `}>
                    © {new Date().getFullYear()} Panel Admin. Todos los derechos reservados.
                </p>
            </footer>
        </div>
    );
};

export default FormLogin;
