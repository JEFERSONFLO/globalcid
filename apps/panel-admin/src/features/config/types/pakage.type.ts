export type Pakagedto = {
    name: string,
    description: string,
    credits: number,
    price: number
}

export type OfferPakageDto = {
    title: string
    description: string
    bonusCredits: number
    discountPct: number
    validFrom: string
    validTo: string
    planId: string
}


export type SubsriptionPakage = {
    planCode: string
    name: string
    price: number
    tripsAllowed: number
    description: string
}

export type PakagesResponse = {
    id: string
    name: string
    description: string
    baseCredits: number
    basePrice: number
    finalCredits: number,
    finalPrice: number,
    hasOffer: boolean,
    offerId: string | null,
    offerType: string | null,
    activeOffer: string | null,
}

export type SubscriptionResponse = {
    id: number
    planCode: string
    price: number
    tripsAllowed: number
    description: string
    name: string
    createdAt: string
    updatedAt: string
    popular: boolean
}