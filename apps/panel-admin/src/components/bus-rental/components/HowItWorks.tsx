

interface Step {
    number: number;
    title: string;
    description: string;
}

const steps: Step[] = [
    {
        number: 1,
        title: "Elige tu plan",
        description: "Selecciona el plan que se adapte al tamaño de tu flota",
    },
    {
        number: 2,
        title: "Configuración",
        description: "Nuestro equipo integra tus vehículos en 24 horas",
    },
    {
        number: 3,
        title: "¡A recibir reservas!",
        description: "Tus vehículos aparecen en la app y comienzan las reservas",
    },
];

const HowItWorks = () => {
    return (
        <section className="py-20 bg-white dark:bg-gray-900">
            <div className="container mx-auto px-6">
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
                        Así de fácil es comenzar
                    </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
                    {steps.map((step) => (
                        <div key={step.number} className="text-center">
                            <div className="w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                                {step.number}
                            </div>
                            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                                {step.title}
                            </h3>
                            <p className="text-gray-600 dark:text-gray-300">{step.description}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default HowItWorks;
