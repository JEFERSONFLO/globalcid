import type { LayoutFromApi } from "../LayoutConfigModal";

export const LayoutPreview2: React.FC<{ layout: LayoutFromApi }> = ({ layout }) => {
    const firstFloor = layout.floors[0];
    if (!firstFloor?.svgMarkup) return null;

    // Modificar el SVG para que sea más grande
    const getScaledSvg = () => {
        const parser = new DOMParser();
        const doc = parser.parseFromString(firstFloor.svgMarkup, 'image/svg+xml');
        const svg = doc.documentElement;

        // Eliminar width y height fijos si existen
        svg.removeAttribute('width');
        svg.removeAttribute('height');

        // Agregar estilos para que el SVG se escale correctamente
        svg.setAttribute('style', 'width: 100%; height: auto; max-width: 100%;');

        // Si el SVG tiene viewBox, lo mantenemos, si no, agregamos uno
        if (!svg.hasAttribute('viewBox')) {
            const width = svg.getAttribute('width') || '250';
            const height = svg.getAttribute('height') || '150';
            svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
        }

        return svg.outerHTML;
    };

    return (
        <div
            className="flex justify-center items-center w-full"
            dangerouslySetInnerHTML={{ __html: getScaledSvg() }}
        />
    );
};