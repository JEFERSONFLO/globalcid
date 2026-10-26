export interface CreditPlanDTO {
  name: string; // Ej: "Plan Básico"
  description: string; // Ej: "Ideal para empezar"
  credits: number; // créditos que otorga
  price: number; // precio en dólares o soles
}
export interface OfferDTO {
  id?: string;
  title: string;
  description?: string;
  bonusCredits?: number;
  discountPct?: number;
  validFrom: Date;
  validTo: Date;
  planId: string;
}

export interface PackagesResponse {
  id: string;
  name: string;
  description: string;
  credits: number;
  price: number;
}
