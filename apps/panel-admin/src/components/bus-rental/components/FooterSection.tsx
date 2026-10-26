// components/bus-rental/components/FooterSection.tsx
import React from "react";

const FooterSection: React.FC = () => {
    return (
        <footer className="bg-gray-900 text-white py-12">
            <div className="container mx-auto px-6 text-center">
                <div className="flex items-center justify-center space-x-2 mb-4">
                    <span className="text-2xl">🌍</span>
                    <span className="text-2xl font-bold">GlobalCid Partners</span>
                </div>
                <p className="text-gray-400 mb-4">
                    Conectamos tu flota con el futuro de la movilidad
                </p>
                <p className="text-gray-500">
                    © 2024 GlobalCid Partners. Todos los derechos reservados.
                </p>
            </div>
        </footer>
    );
};

export default FooterSection;
