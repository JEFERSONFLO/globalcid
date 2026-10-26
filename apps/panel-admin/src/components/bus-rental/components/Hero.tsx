// components/bus-rental/Hero.tsx
import React from 'react';

interface HeroProps {
    scrollToPricing?: () => void;
    scrollToFeatures?: () => void;
}

const Hero: React.FC<HeroProps> = ({ scrollToPricing, scrollToFeatures }) => {
    return (
        <section className="relative bg-gradient-to-br from-blue-600 via-purple-600 to-blue-800 dark:from-blue-900 dark:via-purple-900 dark:to-blue-800 text-white pt-32 pb-20">
            <div className="container mx-auto px-6 text-center">
                <div className="inline-block bg-white/20 backdrop-blur-sm rounded-full px-6 py-2 mb-8">
                    <span className="font-semibold">🚀 Conecta tu flota con miles de usuarios</span>
                </div>

                <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
                    Tu Empresa en
                    <span className="text-yellow-300 block">GlobalCid</span>
                </h1>

                <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto leading-relaxed">
                    Integra tus vehículos en la plataforma líder de reservas y multiplica tus ingresos con nuestro panel de administración.
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <button
                        onClick={scrollToPricing}
                        className="bg-white text-blue-600 px-8 py-4 rounded-full font-bold text-lg hover:bg-gray-100 transform hover:scale-105 transition-all shadow-lg"
                    >
                        Comenzar Ahora
                    </button>
                    <button
                        onClick={scrollToFeatures}
                        className="border-2 border-white text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-white/10 transform hover:scale-105 transition-all"
                    >
                        Ver Beneficios
                    </button>
                </div>
            </div>
        </section>
    );
};

export default Hero;
