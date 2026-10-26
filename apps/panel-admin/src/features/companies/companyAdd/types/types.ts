export type Types = "EMPRESA" | "INDEPENDIENTE" | undefined | null

export type Fields = {
    name: string
    label: string
    type: string
    icon: React.ReactNode;
}
export type FormSectionsItems = {
    title: string
    icon: React.ReactNode;
    fields: Fields[]
}
export type FormSections = FormSectionsItems[];