import type { FC, ReactNode } from "react";

interface ConfigCardProps {
    icon: ReactNode;
    title: string;
    description: string;
    detail: string;
    onClick: () => void;
}

const ConfigCard: FC<ConfigCardProps> = ({
    icon,
    title,
    description,
    detail,
    onClick,
}) => (
    <button
        type="button"
        onClick={onClick}
        className="group flex h-full w-full flex-col items-center rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-blue-300 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-blue-600"
    >
        <span
            aria-hidden="true"
            className="mb-4 flex h-[60px] w-[60px] shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600 transition-colors group-hover:bg-blue-100 dark:bg-blue-950 dark:text-blue-300"
        >
            {icon}
        </span>
        <span className="mb-2 block text-lg font-semibold text-slate-900 dark:text-slate-100">
            {title}
        </span>
        <span className="mb-4 block text-sm text-slate-600 dark:text-slate-300">
            {description}
        </span>
        <span className="mt-auto block w-full border-t border-slate-200 pt-4 text-xs font-medium text-blue-600 dark:border-slate-700 dark:text-blue-300">
            {detail}
        </span>
    </button>
);

export default ConfigCard;
