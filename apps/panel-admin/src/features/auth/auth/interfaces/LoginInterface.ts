export interface LoginInterface {
    email: string;
    password: string;
    remember_session: boolean;
    verification_code?: string;
}
