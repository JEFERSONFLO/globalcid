// src/types/driverDialogs.type.ts
export type DocumentTypeKey = "SOAT" | "PROPERTY" | "LICENSE" | "ALL";

export interface DocumentType {
    key: DocumentTypeKey;
    label: string;
}
