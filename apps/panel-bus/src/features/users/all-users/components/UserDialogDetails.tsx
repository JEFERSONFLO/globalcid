import type { User } from "../types/uset.type";

export const UserDialogDetails = ({ user }: { user: User }) => (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,18rem),1fr))] gap-6 text-slate-700 dark:text-slate-200">
        <section className="space-y-2">
            <h3 className="mb-3 text-base font-semibold text-slate-900 dark:text-slate-100">
                Información Básica
            </h3>
            <p className="text-sm">
                <strong>Último acceso:</strong> {new Date(user.lastLogin).toLocaleString()}
            </p>
            <p className="text-sm">
                <strong>Fecha de registro:</strong> {new Date(user.joinDate).toLocaleDateString()}
            </p>
            {user.phone && (
                <p className="text-sm">
                    <strong>Teléfono:</strong> {user.phone}
                </p>
            )}
        </section>

        {user.address && (
            <section className="space-y-2">
                <h3 className="mb-3 text-base font-semibold text-slate-900 dark:text-slate-100">Dirección</h3>
                <p className="whitespace-pre-wrap text-sm">{user.address}</p>
            </section>
        )}

        {user.bio && (
            <section className="col-span-full space-y-2">
                <h3 className="mb-3 text-base font-semibold text-slate-900 dark:text-slate-100">Biografía</h3>
                <p className="whitespace-pre-wrap break-words text-sm">{user.bio}</p>
            </section>
        )}
    </div>
);
