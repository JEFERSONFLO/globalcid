import { XMLParser } from "fast-xml-parser";

const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "",
});

type SvgPath = {
    id: string;
    d: string;
};

const extractPaths = (node: any): SvgPath[] => {
    let result: SvgPath[] = [];

    if (!node) return result;

    // Si es path
    if (node.path) {
        const paths = Array.isArray(node.path) ? node.path : [node.path];

        paths.forEach((p: any) => {
            if (p.id?.startsWith("seat-")) {
                result.push({
                    id: p.id,
                    d: p.d,
                });
            }
        });
    }

    // Recorrer hijos recursivamente
    Object.keys(node).forEach((key) => {
        if (typeof node[key] === "object") {
            result = result.concat(extractPaths(node[key]));
        }
    });

    return result;
};