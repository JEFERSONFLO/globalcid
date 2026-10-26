import { useState } from "react";
import ConfigCard from "../components/ConfigCard";
import ConfigModal from "../components/ConfigModal";
import { configGroups } from "../components/Groups/configGroups";

const ConfigPage = () => {
    const [openModals, setOpenModals] = useState<Record<string, boolean>>({});

    const handleOpen = (key: string) =>
        setOpenModals((previous) => ({ ...previous, [key]: true }));
    const handleClose = (key: string) =>
        setOpenModals((previous) => ({ ...previous, [key]: false }));

    return (
        <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <header className="mb-8 border-b border-slate-200 pb-4 dark:border-slate-700">
                <h1 className="mb-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                    Configuración del Sistema
                </h1>
                <p className="text-slate-600 dark:text-slate-400">
                    Administra la configuración esencial de tu plataforma.
                </p>
            </header>

            {configGroups.map((group) => (
                <section key={group.header} className="mb-10" aria-label={group.header}>
                    <div className="mb-6 flex items-center gap-4">
                        <span
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300"
                            aria-hidden="true"
                        >
                            {group.icon}
                        </span>
                        <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
                            {group.header}
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                        {group.items.map((section) => (
                            <div key={section.key} className="min-w-0">
                                <ConfigCard
                                    icon={section.icon}
                                    title={section.title}
                                    description={section.description}
                                    detail={section.detail}
                                    onClick={() => handleOpen(section.key)}
                                />
                                <ConfigModal
                                    open={!!openModals[section.key]}
                                    onClose={() => handleClose(section.key)}
                                    header={section.title}
                                    icon={section.icon}
                                    description={section.modalHeader}
                                    actions={section.modalActions}
                                >
                                    {section.modalContent}
                                </ConfigModal>
                            </div>
                        ))}
                    </div>
                </section>
            ))}
        </main>
    );
};

export default ConfigPage;
