import React from 'react';

export interface Feature {
    icon: string;
    title: string;
    description: string;
}

const FeaturesSection: React.FC = () => {
    // Datos internos del componente
    const features: Feature[] = [
        {
            icon: "📊",
            title: "Panel de Control Intuitivo",
            description:
                "Gestiona toda tu flota desde un solo lugar con estadísticas en tiempo real",
        },
        {
            icon: "💰",
            title: "Maximiza tus Ingresos",
            description:
                "Aumenta tus reservas al aparecer en la plataforma líder de transporte",
        },
        {
            icon: "🛡️",
            title: "Seguridad Garantizada",
            description: "Sistema seguro con protección de datos",
        },
        {
            icon: "⚡",
            title: "Configuración Rápida",
            description:
                "Comienza en menos de 24 horas con nuestra implementación express",
        },
    ];

    return (
        <section
            id="features"
            className="py-20 bg-gray-50 dark:bg-gray-800 transition-colors duration-300"
        >
            <div className="container mx-auto px-6">
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
                        Todo lo que obtienes con GlobalCid
                    </h2>
                    <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
                        Conecta tu flota con nuestra plataforma y haz crecer tu negocio
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {features.map((feature, index) => (
                        <div
                            key={index}
                            className="bg-white dark:bg-gray-700 p-8 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-600 hover:shadow-xl transition-all duration-300 hover:transform hover:-translate-y-2"
                        >
                            <div className="text-5xl mb-6">{feature.icon}</div>
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                                {feature.title}
                            </h3>
                            <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                                {feature.description}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default FeaturesSection;
