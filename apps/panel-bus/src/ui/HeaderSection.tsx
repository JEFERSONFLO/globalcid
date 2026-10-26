import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  buttonText?: string;
  buttonIcon?: ReactNode;
  onButtonClick?: () => void;
}

export const HeaderSection = ({
  title,
  description,
  actions,
  buttonText,
  buttonIcon,
  onButtonClick,
}: PageHeaderProps) => (
  <header className="flex flex-wrap items-center justify-between gap-4 pb-4">
    <div className="min-w-0">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{title}</h1>
      {description && (
        <p className="text-sm text-slate-600 dark:text-slate-400">{description}</p>
      )}
    </div>
    {actions ??
      (buttonText && onButtonClick && (
        <button
          type="button"
          onClick={onButtonClick}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 font-medium text-white transition-colors hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          {buttonIcon}
          {buttonText}
        </button>
      ))}
  </header>
);
