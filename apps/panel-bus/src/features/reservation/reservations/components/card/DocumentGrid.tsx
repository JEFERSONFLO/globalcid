import { ComponentGrid } from "../../../../../ui/grilla/Grilla";

export const DocumentGrid = ({
    documents,
    onImageClick,
    onApprove,
    onReject,
    formatDate,
    getStatusColor,
}: {
    documents: any[];
    onImageClick: (url: string) => void;
    onApprove: (docId: string) => void;
    onReject: (docId: string, docType: string) => void;
    formatDate: (date: string) => string;
    getStatusColor: (
        status: string
    ) => "success" | "error" | "warning" | "default";
}) => {
    if (documents.length === 0) {
        return (
            <p className="py-3 text-center text-sm text-slate-500 dark:text-slate-400">
                No hay documentos de este tipo
            </p>
        );
    }

    return (
        <ComponentGrid
            documents={documents}
            onImageClick={(url) => onImageClick(url)}
            onApprove={(doc) => onApprove(doc.id)}
            onReject={(doc) => onReject(doc.id, doc.type)}
            formatDate={formatDate}
            getStatusColor={getStatusColor}
        />
    );
};
