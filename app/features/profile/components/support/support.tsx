// GLOBALCID_PROFILE_V5
import ProfileSettingsCard, { SettingsItem } from "../common/ProfileSettingsCard";
import React from 'react';

export default function Support() {
    const configItems: SettingsItem[] = [
        { icon: 'help-circle-outline', label: 'Ayuda' },
        { icon: 'star-outline', label: 'Calificar aplicación' },
    ];
    return <ProfileSettingsCard title="Soporte" items={configItems} />
} 