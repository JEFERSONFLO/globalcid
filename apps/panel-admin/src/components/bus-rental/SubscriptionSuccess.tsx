import React from "react";
import { CheckCircle, Rocket, Star, Heart, ArrowRight } from "lucide-react";

interface SubscriptionSuccessProps {
  onContinue?: () => void;
}

const SubscriptionSuccess: React.FC<SubscriptionSuccessProps> = ({
  onContinue,
}) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-blue-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Card principal */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl overflow-hidden">
          {/* Header con gradiente */}
          <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-8 text-center">
            <div className="flex justify-center mb-4">
              <div className="relative">
                <CheckCircle className="w-20 h-20 text-white" />
                <div className="absolute -top-2 -right-2">
                  <div className="bg-yellow-400 rounded-full p-1 animate-pulse">
                    <Star className="w-6 h-6 text-yellow-600" />
                  </div>
                </div>
              </div>
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">
              ¡Bienvenido a bordo!
            </h1>
            <p className="text-green-100 text-lg">
              Tu suscripción se ha activado exitosamente
            </p>
          </div>

          {/* Contenido */}
          <div className="p-8">
            {/* Mensaje de agradecimiento */}
            <div className="text-center mb-8">
              <div className="flex justify-center mb-4">
                <Heart className="w-12 h-12 text-pink-500 animate-pulse" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Gracias por confiar en GlobalCid
              </h2>
              <p className="text-gray-600 dark:text-gray-300 text-lg leading-relaxed">
                Estamos emocionados de tenerte en nuestra comunidad. Tu viaje
                hacia una mejor gestión de flota comienza ahora.
              </p>
            </div>

            {/* Pasos siguientes */}
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-6 mb-6">
              <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-4 flex items-center gap-2">
                <Rocket className="w-5 h-5" />
                ¿Qué sigue ahora?
              </h3>
              <ul className="space-y-3 text-sm text-blue-800 dark:text-blue-200">
                <li className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span>
                    Revisa tu email para encontrar las credenciales de acceso
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span>Configura tu perfil y preferencias</span>
                </li>
                <li className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span>Comienza a agregar tus vehículos</span>
                </li>
                <li className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span>Explora todas las funciones disponibles</span>
                </li>
              </ul>
            </div>

            {/* Estadísticas de bienvenida */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                  24/7
                </div>
                <div className="text-xs text-gray-600 dark:text-gray-400">
                  Soporte
                </div>
              </div>
              <div className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                  100%
                </div>
                <div className="text-xs text-gray-600 dark:text-gray-400">
                  Uptime
                </div>
              </div>
              <div className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                  +500
                </div>
                <div className="text-xs text-gray-600 dark:text-gray-400">
                  Clientes
                </div>
              </div>
            </div>

            {/* Botón de acción */}
            <button
              onClick={onContinue}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white py-4 px-6 rounded-xl font-semibold text-lg transition-all duration-200 transform hover:scale-105 shadow-lg flex items-center justify-center gap-3"
            >
              Comenzar mi experiencia
              <ArrowRight className="w-5 h-5" />
            </button>

            {/* Mensaje final */}
            <div className="text-center mt-6">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                ¿Necesitas ayuda?{" "}
                <a
                  href="#"
                  className="text-blue-600 dark:text-blue-400 hover:underline font-semibold"
                >
                  Contáctanos aquí
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* Elementos decorativos */}
        <div className="text-center mt-8">
          <div className="flex justify-center gap-6 text-gray-400">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm">Cuenta activa</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <span className="text-sm">Seguro SSL</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionSuccess;
