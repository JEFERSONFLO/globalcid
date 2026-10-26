import React, { useState } from "react";
import { useSubscription } from "../../hook/usePricing";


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

interface CheckoutModalProps {
  plan: Plan;
  activeStep: number;
  onClose: () => void;
  onNextStep: () => void;
  onBackStep: () => void;
  onSubmitOrder: () => void;
  getCurrentPrice: (plan: Plan) => number;
  mapPlanToComponent: (plan: Plan) => any;
}

const CheckoutModal: React.FC<CheckoutModalProps> = ({
  plan,
  activeStep,
  onClose,
  onNextStep,
  onBackStep,
  getCurrentPrice,
  mapPlanToComponent,
}) => {
  const [formData, setFormData] = useState({
    company_name: "",
    ruc_nit: "",
    phone: "",
    address: "",
    contact_person: "",
    // Correos específicos
    company_email: "", // Email de la empresa
    user_email: "", // Email del usuario principal
    payer_email: "", // Email para suscripción y facturación (ahora es el mismo)
    // Información del usuario
    user_name: "",
    user_phone: "",
    use_same_email: true, // Para sincronizar los correos si el usuario lo desea
  });

  const { mutate: createSubscription, isPending, isError } = useSubscription();

  if (!plan) return null;
  const mappedPlan = mapPlanToComponent(plan);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => {
      const newData = {
        ...prev,
        [name]: type === "checkbox" ? checked : value,
      };

      // Si el usuario marca "usar mismo correo", sincronizamos todos los emails
      if (name === "use_same_email" && checked) {
        const baseEmail = newData.user_email || newData.company_email;
        if (baseEmail) {
          newData.company_email = baseEmail;
          newData.payer_email = baseEmail;
        }
      } else if (
        (name === "user_email" || name === "company_email") &&
        prev.use_same_email
      ) {
        // Si cambia algún email principal y está sincronizado, actualiza todos
        const emailToUse = name === "user_email" ? value : newData.user_email;
        if (emailToUse) {
          newData.company_email = emailToUse;
          newData.payer_email = emailToUse;
        }
      }

      return newData;
    });
  };

  const handleSubmitOrder = async () => {
    if (!isFormValid()) return;

    const subscriptionData = {
      ...formData,
      subscriptionId: mappedPlan.id,
    };

    try {
      await createSubscription(subscriptionData);
    } catch (error) {
      console.error(error);
    }
  };

  const isFormValid = () => {
    // Validación para información de la empresa
    const companyValid =
      formData.company_name.trim() !== "" &&
      formData.ruc_nit.trim() !== "" &&
      formData.phone.trim() !== "" &&
      formData.address.trim() !== "" &&
      formData.contact_person.trim() !== "" &&
      formData.company_email.trim() !== "" &&
      /\S+@\S+\.\S+/.test(formData.company_email);

    // Validación para la cuenta de usuario
    const userValid =
      formData.user_name.trim() !== "" &&
      formData.user_email.trim() !== "" &&
      formData.user_phone.trim() !== "" &&
      /\S+@\S+\.\S+/.test(formData.user_email);

    // Validación para el email de suscripción/facturación
    const payerEmailValid =
      formData.payer_email.trim() !== "" &&
      /\S+@\S+\.\S+/.test(formData.payer_email);

    return companyValid && userValid && payerEmailValid;
  };

  const renderCheckoutStep = () => {
    switch (activeStep) {
      case 0:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                Confirmar Plan Seleccionado
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                Revisa los detalles de tu plan antes de continuar
              </p>
            </div>

            <div className="border-2 border-blue-500 dark:border-blue-400 rounded-xl p-6 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-700 dark:to-gray-800 shadow-lg">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-2xl">{mappedPlan.icon}</span>
                    <h4 className="text-xl font-bold text-gray-900 dark:text-white">
                      {mappedPlan.name}
                    </h4>
                  </div>
                  <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 leading-relaxed">
                    {mappedPlan.description}
                  </p>
                  <div className="flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400 font-semibold">
                    <span className="bg-blue-100 dark:bg-blue-900 px-2 py-1 rounded-lg">
                      {mappedPlan.vehicles}
                    </span>
                  </div>
                </div>
                <div className="text-right ml-4">
                  <div className="flex items-baseline justify-end gap-1">
                    <span className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                      ${getCurrentPrice(plan)}
                    </span>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      /mes
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {mappedPlan.features && mappedPlan.features.length > 0 && (
              <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
                <h5 className="font-semibold text-gray-900 dark:text-white mb-3">
                  Características incluidas:
                </h5>
                <ul className="space-y-2">
                  {mappedPlan.features.map((feature: string, index: number) => (
                    <li
                      key={index}
                      className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300"
                    >
                      <span className="text-green-500">✓</span>
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        );
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                Información de tu Empresa
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                Completa los datos de tu empresa para continuar
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Nombre de la Empresa *
                </label>
                <input
                  name="company_name"
                  value={formData.company_name}
                  onChange={handleInputChange}
                  placeholder="Ingresa el nombre legal de tu empresa"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    RUC/NIT *
                  </label>
                  <input
                    name="ruc_nit"
                    value={formData.ruc_nit}
                    onChange={handleInputChange}
                    placeholder="Número de identificación"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Teléfono de Empresa *
                  </label>
                  <input
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="Número de contacto"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Dirección *
                </label>
                <input
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  placeholder="Dirección principal de la empresa"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Email de la Empresa *
                </label>
                <input
                  name="company_email"
                  type="email"
                  value={formData.company_email}
                  onChange={handleInputChange}
                  placeholder="empresa@ejemplo.com"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Email oficial de la empresa para comunicación general
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Persona de Contacto *
                </label>
                <input
                  name="contact_person"
                  value={formData.contact_person}
                  onChange={handleInputChange}
                  placeholder="Nombre completo del responsable"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all"
                />
              </div>
            </div>

            {isError && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4">
                <p className="text-red-700 dark:text-red-300 text-sm">
                  Error al procesar la suscripción. Por favor, intenta
                  nuevamente.
                </p>
              </div>
            )}
          </div>
        );
      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                Cuenta de Usuario Principal
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                Configura la cuenta administrativa para tu empresa
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Nombre Completo *
                </label>
                <input
                  name="user_name"
                  value={formData.user_name}
                  onChange={handleInputChange}
                  placeholder="Nombre del usuario principal"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Teléfono Personal *
                  </label>
                  <input
                    name="user_phone"
                    value={formData.user_phone}
                    onChange={handleInputChange}
                    placeholder="Tu número de contacto personal"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Email Principal *
                  </label>
                  <input
                    name="user_email"
                    type="email"
                    value={formData.user_email}
                    onChange={handleInputChange}
                    placeholder="tu.email@personal.com"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all"
                  />
                </div>
              </div>

              {/* Opción para usar el mismo correo */}
              <div className="flex items-center gap-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <input
                  type="checkbox"
                  id="use_same_email"
                  name="use_same_email"
                  checked={formData.use_same_email}
                  onChange={handleInputChange}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                />
                <label
                  htmlFor="use_same_email"
                  className="text-sm text-blue-700 dark:text-blue-300"
                >
                  Usar el mismo correo electrónico para suscripción y
                  facturación
                </label>
              </div>

              {/* Email para suscripción/facturación - ahora es payer_email */}
              {!formData.use_same_email && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Email para Suscripción y Facturación *
                  </label>
                  <input
                    name="payer_email"
                    type="email"
                    value={formData.payer_email}
                    onChange={handleInputChange}
                    placeholder="suscripciones@empresa.com"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all"
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Para notificaciones de suscripción y recepción de facturas
                  </p>
                </div>
              )}

              {/* Si está usando el mismo correo, mostramos el campo deshabilitado para visibilidad */}
              {formData.use_same_email && (
                <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Email para Suscripción y Facturación
                    </label>
                    <input
                      type="email"
                      value={formData.user_email || formData.company_email}
                      disabled
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-gray-100 dark:bg-gray-600 text-gray-500 dark:text-gray-400"
                    />
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      Usando el mismo correo electrónico principal
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                Resumen del Pedido
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                Confirma que toda la información sea correcta
              </p>
            </div>

            <div className="border-2 border-green-500 dark:border-green-400 rounded-xl p-6 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-gray-700 dark:to-gray-800 shadow-lg">
              <div className="space-y-4">
                <div className="flex justify-between items-center pb-3 border-b border-gray-200 dark:border-gray-600">
                  <div>
                    <span className="font-bold text-lg text-gray-900 dark:text-white">
                      {mappedPlan.name}
                    </span>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                      Incluye todas las características del plan
                    </p>
                  </div>
                  <span className="text-xl font-bold text-green-600 dark:text-green-400">
                    ${getCurrentPrice(plan)}
                  </span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-300">
                    Período de facturación
                  </span>
                  <span className="font-semibold text-gray-900 dark:text-white">
                    Mensual
                  </span>
                </div>

                <div className="flex justify-between text-lg font-bold pt-3 border-t border-gray-200 dark:border-gray-600">
                  <span>Total a pagar:</span>
                  <span className="text-green-600 dark:text-green-400">
                    ${getCurrentPrice(plan)}
                  </span>
                </div>
              </div>
            </div>

            {/* Información de la empresa en el resumen */}
            <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
              <h5 className="font-semibold text-gray-900 dark:text-white mb-3">
                Información de la empresa:
              </h5>
              <div className="grid grid-cols-1 gap-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-300">
                    Empresa:
                  </span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {formData.company_name}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-300">
                    RUC/NIT:
                  </span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {formData.ruc_nit}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-300">
                    Email Empresa:
                  </span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {formData.company_email}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-300">
                    Contacto:
                  </span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {formData.contact_person}
                  </span>
                </div>
              </div>
            </div>

            {/* Información del usuario en el resumen */}
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4">
              <h5 className="font-semibold text-blue-900 dark:text-blue-100 mb-3">
                Cuenta de Usuario Principal:
              </h5>
              <div className="grid grid-cols-1 gap-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-blue-700 dark:text-blue-300">
                    Nombre:
                  </span>
                  <span className="font-medium text-blue-900 dark:text-blue-100">
                    {formData.user_name}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-blue-700 dark:text-blue-300">
                    Email Principal:
                  </span>
                  <span className="font-medium text-blue-900 dark:text-blue-100">
                    {formData.user_email}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-blue-700 dark:text-blue-300">
                    Teléfono:
                  </span>
                  <span className="font-medium text-blue-900 dark:text-blue-100">
                    {formData.user_phone}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-blue-700 dark:text-blue-300">
                    Email Suscripción/Facturación:
                  </span>
                  <span className="font-medium text-blue-900 dark:text-blue-100">
                    {formData.payer_email}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-4 border border-green-200 dark:border-green-800">
              <div className="flex items-start gap-3">
                <span className="text-green-500 text-lg">💡</span>
                <div>
                  <h5 className="font-semibold text-green-900 dark:text-green-100 mb-1">
                    ¿Listo para comenzar?
                  </h5>
                  <p className="text-sm text-green-700 dark:text-green-300">
                    Tu plan se activará inmediatamente después de la
                    confirmación. Podrás acceder a todas las funciones y
                    gestionar tus vehículos al instante.
                  </p>
                </div>
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  const stepLabels = ["Plan", "Empresa", "Usuario", "Confirmación"];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-800 rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6 rounded-t-3xl flex justify-between items-center">
          <div>
            <h3 className="text-xl font-bold">Unirse a GlobalCid</h3>
            <p className="text-blue-100 text-sm mt-1">
              Paso {activeStep + 1} de 4: {stepLabels[activeStep]}
            </p>
          </div>
          <button
            onClick={onClose}
            disabled={isPending}
            className="text-white hover:text-gray-200 transition-colors duration-200 p-1 rounded-full hover:bg-white/10 disabled:opacity-50"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <div className="p-6">
          {/* Enhanced Stepper */}
          <div className="flex justify-between items-center mb-8">
            {[1, 2, 3, 4].map((step) => (
              <div key={step} className="flex items-center">
                <div className="flex flex-col items-center">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${activeStep >= step - 1
                        ? "bg-blue-600 text-white shadow-lg shadow-blue-500/25"
                        : "bg-gray-200 dark:bg-gray-600 text-gray-500 dark:text-gray-400"
                      }`}
                  >
                    {activeStep > step - 1 ? "✓" : step}
                  </div>
                  <span
                    className={`text-xs mt-2 font-medium ${activeStep >= step - 1
                        ? "text-blue-600 dark:text-blue-400"
                        : "text-gray-500 dark:text-gray-400"
                      }`}
                  >
                    {stepLabels[step - 1]}
                  </span>
                </div>
                {step < 4 && (
                  <div
                    className={`flex-1 h-1 mx-2 transition-all duration-500 ${activeStep >= step
                        ? "bg-blue-600"
                        : "bg-gray-200 dark:bg-gray-600"
                      }`}
                  />
                )}
              </div>
            ))}
          </div>

          {renderCheckoutStep()}

          <div className="flex gap-4 mt-8">
            {activeStep > 0 && (
              <button
                onClick={onBackStep}
                disabled={isPending}
                className="flex-1 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200 disabled:opacity-50"
              >
                Atrás
              </button>
            )}
            {activeStep < 3 ? (
              <button
                onClick={onNextStep}
                disabled={
                  (activeStep === 1 &&
                    (!formData.company_name.trim() ||
                      !formData.ruc_nit.trim() ||
                      !formData.phone.trim() ||
                      !formData.address.trim() ||
                      !formData.contact_person.trim() ||
                      !formData.company_email.trim() ||
                      !/\S+@\S+\.\S+/.test(formData.company_email))) ||
                  (activeStep === 2 &&
                    (!formData.user_name.trim() ||
                      !formData.user_email.trim() ||
                      !formData.user_phone.trim() ||
                      !/\S+@\S+\.\S+/.test(formData.user_email) ||
                      !formData.payer_email.trim() ||
                      !/\S+@\S+\.\S+/.test(formData.payer_email)))
                }
                className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transform hover:scale-105 transition-all duration-200 shadow-lg shadow-blue-500/25 disabled:opacity-50 disabled:transform-none disabled:hover:bg-blue-600"
              >
                Continuar
              </button>
            ) : (
              <button
                onClick={handleSubmitOrder}
                disabled={!isFormValid() || isPending}
                className="flex-1 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl font-semibold hover:from-green-700 hover:to-emerald-700 transform hover:scale-105 transition-all duration-200 shadow-lg shadow-green-500/25 disabled:opacity-50 disabled:transform-none disabled:hover:from-green-600 disabled:hover:to-emerald-600"
              >
                {isPending ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Procesando...
                  </div>
                ) : (
                  "Confirmar e Integrar"
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutModal;
