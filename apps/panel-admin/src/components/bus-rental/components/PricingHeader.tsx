// components/bus-rental/Header.tsx
import React from 'react';

interface HeaderProps {
    isScrolled: boolean;
    darkMode: boolean;
    setDarkMode: React.Dispatch<React.SetStateAction<boolean>>;
}

const Header: React.FC<HeaderProps> = ({ isScrolled, darkMode, setDarkMode }) => {
    return (
        <header
            className={`fixed w-full z-50 transition-all duration-300 ${isScrolled
                    ? 'bg-white/95 dark:bg-gray-900/95 backdrop-blur-md shadow-lg'
                    : 'bg-transparent'
                }`}
        >
            <nav className="container mx-auto px-6 py-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                        <span className="text-2xl">🌍</span>
                        <span
                            className={`text-xl font-bold ${isScrolled ? 'text-gray-900 dark:text-white' : 'text-white'
                                }`}
                        >
                            GlobalCid Partners
                        </span>
                    </div>

                    <div className="flex items-center space-x-4">
                        {/* Dark Mode Toggle */}
                        <button
                            onClick={() => setDarkMode(!darkMode)}
                            className={`p-2 rounded-full transition-all ${isScrolled
                                    ? 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300'
                                    : 'bg-white/20 text-white'
                                }`}
                        >
                            {darkMode ? '☀️' : '🌙'}
                        </button>

                        <div className="hidden md:flex items-center space-x-8">
                            <a
                                href="#features"
                                className={`font-semibold hover:text-blue-600 dark:hover:text-blue-400 transition-colors ${isScrolled ? 'text-gray-700 dark:text-gray-300' : 'text-white'
                                    }`}
                            >
                                Beneficios
                            </a>
                            <a
                                href="#pricing"
                                className={`font-semibold hover:text-blue-600 dark:hover:text-blue-400 transition-colors ${isScrolled ? 'text-gray-700 dark:text-gray-300' : 'text-white'
                                    }`}
                            >
                                Planes
                            </a>
                            <a
                                href="#testimonials"
                                className={`font-semibold hover:text-blue-600 dark:hover:text-blue-400 transition-colors ${isScrolled ? 'text-gray-700 dark:text-gray-300' : 'text-white'
                                    }`}
                            >
                                Casos de Éxito
                            </a>
                            <button className="bg-blue-600 text-white px-6 py-2 rounded-full font-semibold hover:bg-blue-700 transition-all transform hover:scale-105">
                                Acceder al Panel
                            </button>
                        </div>
                    </div>
                </div>
            </nav>
        </header>
    );
};

export default Header;
