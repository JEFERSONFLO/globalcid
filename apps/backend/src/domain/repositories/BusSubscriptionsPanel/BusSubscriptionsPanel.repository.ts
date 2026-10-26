export const BUSSUBSCRIPTIONSPANEL_REPOSITORY = 'BUSSUBSCRIPTIONSPANEL_REPOSITORY';
export interface BusSubscriptionsPanelRepository {

    findAllFeatures(adminId: string): Promise<Features[]>
}

export type Features = {
    id: string
    name: string
    description: string
}