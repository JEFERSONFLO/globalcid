import React, { useState } from "react";
import { usePricing } from "../hook/usePricing";
import CheckoutModal from "./modal/CheckoutModal";

interface FeaturePivot {
  feature: { name: string };
}

interface Plan {
  id: string;
  name: string;
  description: string;
  cost: number;
  discount: number;
  hasAnnual: boolean;
  maxVehicles: number | null;
  unlimitedVehicles: boolean;
  featuresPivot?: FeaturePivot[];
}

interface MappedPlan {
  id: string;
  name: string;
  code: string;
  monthlyPrice: number;
  description: string;
  popular: boolean;
  vehicles: string;
  features: string[];
  color: string;
  icon: string;
}

const PricingSection: React.FC = () => {
  const { data: plans = [], isLoading, error } = usePricing();
  const [hoveredPlan, setHoveredPlan] = useState<string | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [openCheckout, setOpenCheckout] = useState(false);
  const [activeStep, setActiveStep] = useState(0);

  const mapPlanToComponent = (plan: Plan): MappedPlan => {
    const monthlyPrice = plan.cost;

    const planName = plan.name.toLowerCase();
    const isPopular =
      planName.includes("enterprise") ||
      planName.includes("empresarial") ||
      planName.includes("profesional");

    let color = "blue";
    let icon = "🚐";

    if (
      planName.includes("premium") ||
      planName.includes("empresarial") ||
      planName.includes("enterprise")
    ) {
      color = "purple";
      icon = "🚌";
    } else if (
      planName.includes("básico") ||
      planName.includes("basic") ||
      planName.includes("starter")
    ) {
      color = "blue";
      icon = "🚐";
    } else {
      color = "orange";
      icon = "🚍";
    }

    return {
      id: plan.id,
      name: plan.name,
      code: plan.name.toLowerCase(),
      monthlyPrice,
      description: plan.description,
      popular: isPopular,
      vehicles: plan.unlimitedVehicles
        ? "Vehículos ilimitados"
        : `Hasta ${plan.maxVehicles} vehículos`,
      features: plan.featuresPivot?.map((fp) => fp.feature.name) || [],
      color,
      icon,
    };
  };

  const handlePlanSelect = (plan: Plan) => {
    setSelectedPlan(plan);
    setOpenCheckout(true);
  };

  const handleCloseCheckout = () => {
    setOpenCheckout(false);
    setSelectedPlan(null);
    setActiveStep(0);
  };

  const handleNextStep = () => {
    setActiveStep((prev) => prev + 1);
  };

  const handleBackStep = () => {
    setActiveStep((prev) => prev - 1);
  };

  const handleSubmitOrder = () => {
    console.log("Procesando orden:", { plan: selectedPlan });
    handleCloseCheckout();
  };

  const getCurrentPrice = (plan: any) => {
    if (!plan) return 0;
    const mappedPlan = mapPlanToComponent(plan);
    return mappedPlan.monthlyPrice;
  };

  if (isLoading) return <div>Cargando planes...</div>;
  if (error) return <div>Error al cargar planes</div>;

  return (
    <section
      className="py-20 bg-gray-50 dark:bg-gray-800 transition-colors duration-300"
      id="pricing"
    >
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
            Planes para cada tamaño de flota
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Elige el plan perfecto para tu empresa. Todos incluyen integración
            completa con GlobalCid.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {plans.map((plan) => {
            const mappedPlan = mapPlanToComponent(plan);
            return (
              <div
                key={plan.id}
                className={`relative bg-white dark:bg-gray-700 rounded-3xl shadow-xl transition-all duration-300 hover:transform hover:-translate-y-4 ${
                  mappedPlan.popular
                    ? "border-2 border-blue-500 dark:border-blue-400 scale-105"
                    : "border border-gray-200 dark:border-gray-600"
                }`}
                onMouseEnter={() => setHoveredPlan(plan.id)}
                onMouseLeave={() => setHoveredPlan(null)}
              >
                {mappedPlan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="bg-blue-600 text-white px-6 py-2 rounded-full text-sm font-bold">
                      MÁS POPULAR
                    </span>
                  </div>
                )}

                <div className="p-8">
                  <div className="text-center mb-6">
                    <div className="text-4xl mb-4">{mappedPlan.icon}</div>
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                      {mappedPlan.name}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-300">
                      {mappedPlan.description}
                    </p>
                    <p className="text-blue-600 dark:text-blue-400 font-semibold mt-2">
                      {mappedPlan.vehicles}
                    </p>
                  </div>

                  <div className="text-center mb-6">
                    <div className="text-4xl font-bold text-blue-600 dark:text-blue-400">
                      ${mappedPlan.monthlyPrice}
                    </div>
                    <div className="text-gray-500 dark:text-gray-400">
                      por mes
                    </div>
                  </div>

                  <ul className="space-y-3 mb-8">
                    {mappedPlan.features.map((feature, index) => (
                      <li key={index} className="flex items-start">
                        <span className="text-green-500 mr-3 mt-1 flex-shrink-0">
                          ✓
                        </span>
                        <span className="text-gray-700 dark:text-gray-300 text-sm">
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <button
                    onClick={() => handlePlanSelect(plan)}
                    className={`w-full py-4 rounded-xl font-bold text-lg transition-all ${
                      mappedPlan.popular
                        ? "bg-blue-600 text-white hover:bg-blue-700"
                        : "bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-white hover:bg-gray-200 dark:hover:bg-gray-500"
                    } ${
                      hoveredPlan === plan.id
                        ? "transform scale-105 shadow-lg"
                        : ""
                    }`}
                  >
                    Comenzar Ahora
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {openCheckout && selectedPlan && (
        <CheckoutModal
          plan={selectedPlan}
          activeStep={activeStep}
          onClose={handleCloseCheckout}
          onNextStep={handleNextStep}
          onBackStep={handleBackStep}
          onSubmitOrder={handleSubmitOrder}
          getCurrentPrice={getCurrentPrice}
          mapPlanToComponent={mapPlanToComponent}
        />
      )}
    </section>
  );
};

export default PricingSection;