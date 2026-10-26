export type UserType = 'INDEPENDIENTE' | 'EMPRESA';

const USER_TYPES: readonly UserType[] = ['INDEPENDIENTE', 'EMPRESA'];

export function getUserTypeFromCookie(): UserType | null {
    const cookies = document.cookie.split('; ');

    for (const cookie of cookies) {
        const separatorIndex = cookie.indexOf('=');
        if (separatorIndex === -1) continue;

        const key = cookie.slice(0, separatorIndex);
        const value = decodeURIComponent(cookie.slice(separatorIndex + 1));

        if (key === 'userType' && USER_TYPES.includes(value as UserType)) {
            return value as UserType;
        }
    }

    return null;
}