import { CheckCircle2, XCircle, ZoomIn } from "lucide-react";
import type { VehiclePhoto } from "../../types/driver.type";

type PhotoStatusColor = "success" | "error" | "warning" | "default";

const statusClasses: Record<PhotoStatusColor, string> = {
    success: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200",
    error: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200",
    warning: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200",
    default: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200",
};

export const VehicleCard = ({
    vehicle,
    onImageClick,
    onApprovePhoto,
    onRejectPhoto,
    formatDate,
    getStatusColor,
}: {
    vehicle: any;
    onImageClick: (url: string) => void;
    onApprovePhoto: (photoId: string) => void;
    onRejectPhoto: (photoId: string, photoType: string) => void;
    formatDate: (date: string) => string;
    getStatusColor: (status: string) => PhotoStatusColor;
}) => {
    const photos: VehiclePhoto[] = vehicle.photos ?? [];
    return (
        <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    {vehicle.brand} {vehicle.model} ({vehicle.year})
                </h3>
                <span className="rounded-full border border-blue-300 px-3 py-1 text-xs font-medium text-blue-700 dark:border-blue-700 dark:text-blue-300">
                    {vehicle.plate}
                </span>
            </div>
            <div className="flex flex-col gap-5 md:flex-row">
                <dl className="grid shrink-0 gap-3 text-sm md:w-1/5">
                    <div>
                        <dt className="text-slate-500 dark:text-slate-400">Color</dt>
                        <dd className="font-medium text-slate-900 dark:text-slate-100">{vehicle.color}</dd>
                    </div>
                    <div>
                        <dt className="text-slate-500 dark:text-slate-400">Placa</dt>
                        <dd className="font-medium text-slate-900 dark:text-slate-100">{vehicle.plate}</dd>
                    </div>
                </dl>
                <section className="min-w-0 flex-1" aria-label="Fotos del vehículo">
                    <h4 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
                        Fotos del Vehículo ({photos.length})
                    </h4>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                        {photos.map((photo) => (
                            <div key={photo.id} className="min-w-0 overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700">
                                <button
                                    type="button"
                                    onClick={() => onImageClick(photo.url || "")}
                                    className="block w-full overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
                                    aria-label={`Ver fotografía: ${photo.type}`}
                                >
                                    <img src={photo.url || ""} alt={photo.type} loading="lazy" className="h-32 w-full object-cover" />
                                </button>
                                <div className="space-y-2 bg-slate-50 p-2 text-xs dark:bg-slate-800">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="font-medium text-slate-900 dark:text-slate-100">{photo.type}</span>
                                        {photo.status && (
                                            <span className={`rounded-full px-2 py-0.5 ${statusClasses[getStatusColor(photo.status)]}`}>
                                                {photo.status}
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-slate-500 dark:text-slate-400">{formatDate(photo.createdAt)}</p>
                                    {photo.rejectionReason && (
                                        <p className="text-red-700 dark:text-red-300">Razón: {photo.rejectionReason}</p>
                                    )}
                                    <div className="flex items-center justify-end gap-1">
                                        <button type="button" onClick={() => onImageClick(photo.url || "")}
                                            aria-label={`Ampliar ${photo.type}`} title="Ampliar imagen"
                                            className="rounded-md p-2 text-slate-600 hover:bg-slate-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500 dark:text-slate-300 dark:hover:bg-slate-700">
                                            <ZoomIn aria-hidden="true" size={17} />
                                        </button>
                                        {(photo.status === "Pending" || !photo.status) && (
                                            <>
                                                <button type="button" onClick={() => onApprovePhoto(photo.id)}
                                                    aria-label={`Aprobar ${photo.type}`} title="Aprobar fotografía"
                                                    className="rounded-md p-2 text-emerald-700 hover:bg-emerald-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-600 dark:text-emerald-300 dark:hover:bg-slate-700">
                                                    <CheckCircle2 aria-hidden="true" size={17} />
                                                </button>
                                                <button type="button" onClick={() => onRejectPhoto(photo.id, photo.type)}
                                                    aria-label={`Rechazar ${photo.type}`} title="Rechazar fotografía"
                                                    className="rounded-md p-2 text-red-700 hover:bg-red-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-600 dark:text-red-300 dark:hover:bg-slate-700">
                                                    <XCircle aria-hidden="true" size={17} />
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </article>
    );
};
