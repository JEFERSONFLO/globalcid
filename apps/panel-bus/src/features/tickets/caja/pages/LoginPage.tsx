import { useTheme } from "@mui/material";
import { AlertCircle, CreditCard, Lock, LogIn, User } from "lucide-react";
import { useState } from "react";
import { useLoginFact } from "../hooks/useCaja";


const LoginFact = () => {
    const theme = useTheme();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const { mutate: login, isPending } = useLoginFact();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        if (!username.trim() || !password.trim()) {
            setError("Por favor, complete todos los campos");
            return;
        }

        login(
            { usuario: username, password },
            {
                onSuccess: () => {
                    window.location.href;
                },
                onError: (err: any) => {
                    setError(err?.message || "Error al iniciar sesión. Verifique sus credenciales.");
                },
            }
        );
    };

    return (/* items-center */
        <div
            className="min-h-screen flex  justify-center p-4"
            style={{
                backgroundColor: theme.palette.background.default,
            }}
        >
            <div className="w-full max-w-md">
                {/* Logo / Header */}
                <div className="text-center mb-8">
                    <div
                        className="w-20 h-20 mx-auto mb-4 rounded-2xl flex items-center justify-center"
                        style={{
                            backgroundColor: theme.palette.primary.main,
                        }}
                    >
                        <CreditCard size={40} className="text-white" />
                    </div>
                    <h1
                        className="text-2xl font-bold"
                        style={{ color: theme.palette.text.primary }}
                    >
                        Sistema de Venta
                    </h1>
                    <p
                        className="text-sm mt-1"
                        style={{ color: theme.palette.text.secondary }}
                    >
                        Inicie sesión para acceder al sistema
                    </p>
                </div>

                {/* Formulario de Login */}
                <div
                    className="rounded-xl p-6 shadow-lg"
                    style={{
                        backgroundColor: theme.palette.background.paper,
                        border: `1px solid ${theme.palette.divider}`,
                    }}
                >
                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* Campo Usuario */}
                        <div>
                            <label
                                className="block text-sm font-medium mb-2"
                                style={{ color: theme.palette.text.primary }}
                            >
                                Usuario
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                                    <User size={18} style={{ color: theme.palette.text.secondary }} />
                                </div>
                                <input
                                    type="text"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    placeholder="Ingrese su usuario"
                                    className="w-full pl-10 pr-4 py-2 rounded-lg focus:outline-none focus:ring-2 transition-all"
                                    style={{
                                        backgroundColor: theme.palette.background.default,
                                        color: theme.palette.text.primary,
                                        border: `1px solid ${theme.palette.divider}`,
                                        outline: "none",
                                    }}
                                    onFocus={(e) => {
                                        e.target.style.borderColor = theme.palette.primary.main;
                                        e.target.style.boxShadow = `0 0 0 2px ${theme.palette.primary.main}20`;
                                    }}
                                    onBlur={(e) => {
                                        e.target.style.borderColor = theme.palette.divider;
                                        e.target.style.boxShadow = "none";
                                    }}
                                />
                            </div>
                        </div>

                        {/* Campo Contraseña */}
                        <div>
                            <label
                                className="block text-sm font-medium mb-2"
                                style={{ color: theme.palette.text.primary }}
                            >
                                Contraseña
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                                    <Lock size={18} style={{ color: theme.palette.text.secondary }} />
                                </div>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Ingrese su contraseña"
                                    className="w-full pl-10 pr-4 py-2 rounded-lg focus:outline-none focus:ring-2 transition-all"
                                    style={{
                                        backgroundColor: theme.palette.background.default,
                                        color: theme.palette.text.primary,
                                        border: `1px solid ${theme.palette.divider}`,
                                        outline: "none",
                                    }}
                                    onFocus={(e) => {
                                        e.target.style.borderColor = theme.palette.primary.main;
                                        e.target.style.boxShadow = `0 0 0 2px ${theme.palette.primary.main}20`;
                                    }}
                                    onBlur={(e) => {
                                        e.target.style.borderColor = theme.palette.divider;
                                        e.target.style.boxShadow = "none";
                                    }}
                                />
                            </div>
                        </div>

                        {/* Mensaje de Error */}
                        {error && (
                            <div
                                className="flex items-center gap-2 p-3 rounded-lg text-sm"
                                style={{
                                    backgroundColor: theme.palette.error?.main + "20",
                                    color: theme.palette.error?.main || "#f44336",
                                }}
                            >
                                <AlertCircle size={16} />
                                <span>{error}</span>
                            </div>
                        )}

                        {/* Botón de Login */}
                        <button
                            type="submit"
                            disabled={isPending}
                            className="w-full rounded-lg px-4 py-3 text-lg font-medium text-white transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                            style={{
                                backgroundColor: theme.palette.primary.main,
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.backgroundColor = theme.palette.primary.dark;
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.backgroundColor = theme.palette.primary.main;
                            }}
                        >
                            {isPending ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                    Ingresando...
                                </>
                            ) : (
                                <>
                                    <LogIn size={20} />
                                    Iniciar Sesión
                                </>
                            )}
                        </button>
                    </form>

                    {/* Footer */}
                    <div
                        className="mt-6 pt-4 text-center text-xs border-t"
                        style={{
                            borderColor: theme.palette.divider,
                            color: theme.palette.text.secondary,
                        }}
                    >
                        <p>Sistema de Gestión de Ventas</p>
                        <p className="mt-1">© {new Date().getFullYear()} - Todos los derechos reservados</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginFact;