// components/bus-rental/components/TestimonialsSection.tsx
import React from "react";

export interface Testimonial {
    name: string;
    company: string;
    rating: number;
    comment: string;
    avatar: string;
    result: string;
}

// Datos de testimonios (en el mismo archivo)
const testimonialsData: Testimonial[] = [
    {
        name: "Transportes Rápidos SA",
        company: "25 vehículos en plataforma",
        rating: 5,
        comment:
            "Desde que nos unimos a GlobalCid, nuestras reservas aumentaron un 60%. El panel es increíblemente fácil de usar.",
        avatar: "TR",
        result: "+60% reservas",
    },
    {
        name: "Mobility Solutions",
        company: "45 vehículos en plataforma",
        rating: 5,
        comment:
            "La integración fue perfecta. En 2 días teníamos todos nuestros vehículos en la app recibiendo reservas constantemente.",
        avatar: "MS",
        result: "200+ reservas/mes",
    },
    {
        name: "Urban Transport Group",
        company: "80 vehículos en plataforma",
        rating: 4,
        comment:
            "El soporte técnico es excepcional. Nos ayudaron a optimizar nuestras rutas y aumentar la eficiencia.",
        avatar: "UT",
        result: "35% más eficiente",
    },
];

const TestimonialsSection: React.FC = () => {
    const renderStars = (rating: number) => {
        return [...Array(5)].map((_, i) => (
            <span
                key={i}
                className={`text-lg ${i < rating ? "text-yellow-400" : "text-gray-300 dark:text-gray-600"
                    }`}
            >
                ★
            </span>
        ));
    };

    return (
        <section
            id="testimonials"
            className="py-20 bg-white dark:bg-gray-900 transition-colors duration-300"
        >
            <div className="container mx-auto px-6">
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
                        Empresas que ya crecen con nosotros
                    </h2>
                    <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
                        Descubre cómo otras empresas han multiplicado sus reservas con GlobalCid
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {testimonialsData.map((testimonial, index) => (
                        <div
                            key={index}
                            className="bg-gray-50 dark:bg-gray-800 p-8 rounded-2xl hover:shadow-lg transition-all duration-300"
                        >
                            <div className="flex items-center mb-6">
                                <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold mr-4">
                                    {testimonial.avatar}
                                </div>
                                <div>
                                    <h4 className="font-bold text-gray-900 dark:text-white">
                                        {testimonial.name}
                                    </h4>
                                    <p className="text-gray-600 dark:text-gray-300 text-sm">
                                        {testimonial.company}
                                    </p>
                                </div>
                            </div>

                            <div className="flex mb-4">{renderStars(testimonial.rating)}</div>

                            <p className="text-gray-700 dark:text-gray-300 italic mb-4">
                                "{testimonial.comment}"
                            </p>

                            <div className="bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200 px-3 py-2 rounded-lg text-sm font-semibold inline-block">
                                {testimonial.result}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default TestimonialsSection;
