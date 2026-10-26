import { useTheme } from "@mui/material/styles";
import type { ReactNode } from "react";

interface PageHeaderProps {
    title: string;
    description?: string;
    actions?: ReactNode;

    buttonText?: string;
    buttonIcon?: ReactNode;
    onButtonClick?: () => void;

    secondaryButtonText?: string;
    secondaryButtonIcon?: ReactNode;
    onSecondaryButtonClick?: () => void;
}

export const HeaderSection = ({
    title,
    description,
    actions,
    buttonText,
    buttonIcon,
    onButtonClick,
    secondaryButtonText,
    secondaryButtonIcon,
    onSecondaryButtonClick,
}: PageHeaderProps) => {
    const theme = useTheme();

    return (
        <div className="flex justify-between items-center pb-4">
            <div>
                <h1 className="text-2xl font-bold">{title}</h1>
                {description && (
                    <p
                        className="text-sm"
                        style={{ color: theme.palette.text.secondary }}
                    >
                        {description}
                    </p>
                )}
            </div>

            <div className="flex items-center gap-3">
                {actions}
                {secondaryButtonText && onSecondaryButtonClick && (
                    <button
                        onClick={onSecondaryButtonClick}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium border cursor-pointer"
                        style={{
                            borderColor: theme.palette.primary.main,
                            color: theme.palette.primary.main,
                        }}
                    >
                        {secondaryButtonIcon}
                        {secondaryButtonText}
                    </button>
                )}

                {buttonText && onButtonClick && (
                    <button
                        onClick={onButtonClick}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-white cursor-pointer"
                        style={{ backgroundColor: theme.palette.primary.main }}
                    >
                        {buttonIcon}
                        {buttonText}
                    </button>
                )}
            </div>
        </div>
    );
};
