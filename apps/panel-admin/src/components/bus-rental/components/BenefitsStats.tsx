import React from 'react';

export interface Benefit {
    title: string;
    description: string;
    metric: string;
}

const BenefitsStats: React.FC = () => {
    // Datos internos del componente
    const benefits: Benefit[] = [
        {
            title: "Más Reservas",
            description: "Aumenta tus ingresos apareciendo en la app de GlobalCid",
            metric: "+40%",
        },
        {
            title: "Tiempo Ahorrado",
            description: "Automatiza la gestión de tu flota y enfócate en crecer",
            metric: "15h/semana",
        },
        {
            title: "Clientes Satisfechos",
            description: "Mejora la experiencia de tus clientes con reservas fáciles",
            metric: "98%",
        },
    ];

    return (
        <section className="py-16 bg-white dark:bg-gray-900">
            <div className="container mx-auto px-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {benefits.map((benefit, index) => (
                        <div key={index} className="text-center">
                            <div className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-2">
                                {benefit.metric}
                            </div>
                            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                                {benefit.title}
                            </h3>
                            <p className="text-gray-600 dark:text-gray-300">
                                {benefit.description}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default BenefitsStats;
