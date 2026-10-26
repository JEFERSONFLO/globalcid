import type { LayoutFromApi } from "../LayoutConfigModal";

export const LayoutPreview1: React.FC<{ layout: LayoutFromApi }> = ({ layout }) => {
    const firstFloor = layout.floors[0];
    if (!firstFloor?.svgMarkup) return null;

    return (
        <div
            className="flex justify-center items-center"
            dangerouslySetInnerHTML={{ __html: firstFloor.svgMarkup }}
        />
    );
};

