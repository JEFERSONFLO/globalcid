import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Mail, SunMoon } from "lucide-react";

interface RecoverPageProps {
    toggleTheme: () => void;
    mode: "light" | "dark";
}

const RecoverPage = ({ toggleTheme, mode }: RecoverPageProps) => {
    const navigate = useNavigate();
    const darkMode = mode === "dark";
    const [email, setEmail] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [isSent, setIsSent] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);

        try {
            await new Promise((resolve) => setTimeout(resolve, 1500));
            setIsSent(true);
        } catch {
            setError("Error al enviar el código. Por favor, intenta nuevamente.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div
            className={`
                min-h-screen flex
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
                    bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-950
                    p-16 flex-col justify-between
                    text-white
                "
            >
                <div>
                    <div className="w-20 h-20 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center mb-8">
                        <Mail size={40} className="text-white" />
                    </div>

                    <h1 className="text-5xl font-bold leading-tight text-white">
                        ¿Olvidaste tu contraseña?
                    </h1>

                    <p className="mt-4 text-lg max-w-md text-white/90">
                        No te preocupes, te enviaremos un código de verificación
                        para restablecer tu contraseña de forma segura.
                    </p>
                </div>

                <div className="grid grid-cols-2 gap-6">
                    {[
                        { icon: Mail, title: "Correo", desc: "Recibirás un código de verificación." },
                        { icon: Mail, title: "Seguro", desc: "Proceso encriptado y seguro." },
                        { icon: Mail, title: "Rápido", desc: "Restablece en pocos minutos." },
                        { icon: Mail, title: "Soporte", desc: "Ayuda disponible 24/7." },
                    ].map((item, idx) => (
                        <div key={idx} className="bg-white/10 rounded-xl p-5 backdrop-blur-sm">
                            <item.icon className="mb-3 text-white" size={20} />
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
                            <Mail size={28} className="text-white" />
                        </div>
                        <h1 className="text-2xl font-bold">Recuperar Contraseña</h1>
                        <p className="opacity-70 mt-2">Te enviaremos un código de verificación</p>
                    </div>

                    {/* Form header */}
                    <div className="mb-8">
                        {/* Botón volver */}
                        <button
                            onClick={() => navigate("/login")}
                            className={`
                                flex items-center gap-2 mb-4
                                text-sm font-medium transition-colors
                                ${darkMode ? "text-slate-400 hover:text-slate-200" : "text-slate-600 hover:text-slate-900"}
                            `}
                        >
                            <ArrowLeft size={18} />
                            Volver al inicio de sesión
                        </button>

                        <h2 className="text-3xl font-bold">Recuperar contraseña</h2>
                        <p className="mt-2 opacity-70">
                            Ingresa tu correo para recibir el código
                        </p>
                    </div>

                    {!isSent ? (
                        <div className="w-full">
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
                                        disabled={isLoading}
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

                                {/* Submit Button */}
                                <button
                                    type="submit"
                                    disabled={isLoading || !email}
                                    className={`
                                        w-full py-2.5 px-4 rounded-xl font-semibold text-white
                                        transition-all duration-200 transform
                                        focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
                                        disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none
                                        ${isLoading || !email
                                            ? 'bg-blue-400 cursor-not-allowed'
                                            : 'bg-blue-600 hover:bg-blue-700 hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0'
                                        }
                                    `}
                                >
                                    {isLoading ? (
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
                                            Enviando...
                                        </span>
                                    ) : (
                                        "Enviar código"
                                    )}
                                </button>
                            </form>
                        </div>
                    ) : (
                        <div className="text-center py-6">
                            <div className="text-6xl mb-4">✉️</div>
                            <h3 className="text-xl font-bold mb-2">¡Código Enviado!</h3>
                            <p className={`
                                text-sm mb-6
                                ${darkMode ? 'text-slate-400' : 'text-slate-600'}
                            `}>
                                Hemos enviado un código de verificación a <br />
                                <strong className={darkMode ? 'text-slate-200' : 'text-slate-900'}>
                                    {email}
                                </strong>
                            </p>
                            <button
                                onClick={() => navigate("/login")}
                                className={`
                                    w-full py-2.5 px-4 rounded-xl font-semibold text-white
                                    transition-all duration-200 transform
                                    bg-blue-600 hover:bg-blue-700 hover:shadow-lg hover:-translate-y-0.5
                                    focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
                                `}
                            >
                                Continuar
                            </button>
                            <button
                                onClick={() => {
                                    setIsSent(false);
                                    setError(null);
                                }}
                                className={`
                        w-full py-2.5 px-4 rounded-xl font-semibold text-white
                        transition-all duration-200 transform
                        focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
                        disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none
                     
                    `}
                            >
                                Reenviar código
                            </button>
                        </div>
                    )}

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
            </div>
        </div>
    );
};

export default RecoverPage;

/*    ${loading
                                        ? 'bg-blue-400 cursor-not-allowed'
                                        : 'bg-blue-600 hover:bg-blue-700 hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0'
                                    } */
