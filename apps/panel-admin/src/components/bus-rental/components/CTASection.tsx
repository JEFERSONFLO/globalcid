// components/bus-rental/components/CTASection.tsx
import React from "react";


interface CTASectionProps {
    scrollToPricing?: () => void;
    scrollToFeatures?: () => void;
}
const CTASection: React.FC<CTASectionProps> = ({ scrollToPricing }) => {
    return (
        <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-800 dark:to-purple-800 text-white">
            <div className="container mx-auto px-6 text-center">
                <h2 className="text-3xl md:text-5xl font-bold mb-6">
                    ¿Listo para multiplicar tus reservas?
                </h2>
                <p className="text-xl mb-8 max-w-2xl mx-auto opacity-90">
                    Comienza hoy mismo y en 24 horas tus vehículos estarán recibiendo
                    reservas en GlobalCid
                </p>
                <button
                    onClick={scrollToPricing}
                    className="bg-white text-blue-600 px-8 py-4 rounded-full font-bold text-lg hover:bg-gray-100 transform hover:scale-105 transition-all shadow-lg"
                >
                    Comenzar con Business Plan
                </button>
            </div>
        </section>
    );
};

export default CTASection;
