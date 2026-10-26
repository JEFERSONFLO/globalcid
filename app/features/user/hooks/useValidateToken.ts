import { ValidateToken } from '@/features/auth/service/authService';

import { useCallback, useEffect, useState } from 'react';
import { ValidateTokenResponse } from '../types/auth';
import { useLogout } from './useLogout';

export function useValidateToken() {
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<Error | null>(null);
    const [data, setData] = useState<ValidateTokenResponse | null>(null);
    const { postLogout } = useLogout()
    const validate = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const result = await ValidateToken();
            setData(result);
            return result;
        } catch (err: any) {
            const logout = await postLogout();
            console.log("Logout result:", logout);
            console.error("Error validating token:", err);
            setError(err);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    return {
        validate,
        loading,
        error,
        data,
    };
}
