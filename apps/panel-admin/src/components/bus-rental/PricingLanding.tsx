
import { useEffect, useState } from "react";
import BenefitsStats from "./components/BenefitsStats";
import CTASection from "./components/CTASection";
import FeaturesSection from "./components/FeaturesSection";
import FooterSection from "./components/FooterSection";
import Hero from "./components/Hero";
import HowItWorks from "./components/HowItWorks";
import Header from "./components/PricingHeader";
import PricingSection from "./components/PricingSection";
import TestimonialsSection from "./components/TestimonialsSection";


const PricingLanding = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [darkMode, setDarkMode] = useState(false);




  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-blue-900/20 transition-colors duration-300">
      {/* Header */}
      <Header
        isScrolled={isScrolled}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
      />
      {/* Hero Section */}
      <Hero
        scrollToPricing={() => {
          const el = document.getElementById("pricing");
          el?.scrollIntoView({ behavior: "smooth" });
        }}
        scrollToFeatures={() => {
          const el = document.getElementById("features");
          el?.scrollIntoView({ behavior: "smooth" });
        }}
      />

      {/* Benefits Stats */}
      <BenefitsStats />

      {/* Features Section */}
      <FeaturesSection />

      {/* How It Works */}
      <HowItWorks />

      {/* Pricing Section */}

      <PricingSection />

      {/* Testimonials Section */}
      <TestimonialsSection />

      {/* CTA Section */}
      <CTASection
        scrollToPricing={() => {
          const el = document.getElementById("pricing");
          el?.scrollIntoView({ behavior: "smooth" });
        }}
      />
      {/* Footer */}
      <FooterSection />
    </div>
  );
};

export default PricingLanding;
