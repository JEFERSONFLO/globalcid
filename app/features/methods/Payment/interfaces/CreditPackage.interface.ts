export interface ActiveOffer {
    id: string;
    title: string;
    description?: string | null;
    bonusCredits: number;
    discountPct: number;
    validFrom: string; // ISO Date string
    validTo: string;   // ISO Date string
}

export type OfferType = "bonus" | "discount" | "mixed" | null;

export interface CreditPackage {
    id: string;
    name: string;
    description?: string | null;
    baseCredits: number;
    basePrice: number;
    finalCredits: number;
    finalPrice: number;
    hasOffer: boolean;
    offerId: string | null;
    offerType: OfferType;
    activeOffer: ActiveOffer | null;
}
