import React from 'react';
import SearchBar from '../ui/Search';

type Props = {
    onChangeText?: (text: string) => void;
    onPressFilter?: () => void;
};

export default function Search({ onChangeText, onPressFilter }: Props) {
    return (
        <SearchBar
            placeholder="Buscar por nombre o código"
            showFilter
            filterIconName="options"
            onChangeText={onChangeText}
            onPressFilter={onPressFilter}
        />
    );
}
