import { Ionicons } from "@expo/vector-icons";

export type DocumentType =
    | "SOAT"
    | "LICENSE"
    | "PROPERTY_CARD"
    | "TECHNICAL_REVIEW";

export type DocumentData = {
    type: DocumentType;
    uri: string;
    name: string;
    documentNumber: string;
    validFrom?: string;
    validUntil?: string;
};

// Configuración visual básica
export type DocumentConfig = {
    type: DocumentType;
    title: string;
    description: string;
    icon: keyof typeof Ionicons.glyphMap;
    placeholder: string;
};
