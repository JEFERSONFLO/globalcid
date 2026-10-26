import { useEffect, useState } from "react";
import { centerDriverProfile } from "../service/centerDriver.service";
import { Driver } from './../interface/profile.interface';

export function useProfileDriver() {
    const [profile, setProfile] = useState<Driver | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchProfile = async () => {
        setLoading(true);
        try {
            const response = await centerDriverProfile();
            setProfile(response);


        } catch (error) {
            setError("Failed to fetch profile");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchProfile();
    }, []);

    return { profile, loading, error, fetchProfile };
}
