export type Sectiondriver = "faces" | "vehicles" | "documents" | null

// types/sections.types.ts
export interface SectionDriverState {
    faces: boolean;
    vehicles: boolean;
    documents: boolean;
}
