import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/utils";
import { useTheme } from "@mui/material";

const buttonVariants = cva(
    "inline-flex items-center justify-center rounded-md font-medium transition-colors focus:outline-none focus:ring-1 disabled:opacity-50 disabled:pointer-events-none cursor-pointer",
    {
        variants: {
            variant: {
                contained: "shadow-sm",

                outlined: "border",

                text: "bg-transparent",

                default:
                    "bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500",

                destructive:
                    "bg-red-600 text-white hover:bg-red-700 focus:ring-red-500",

                success:
                    "bg-green-600 text-white hover:bg-green-700 focus:ring-green-500",

                outline:
                    "bg-transparent border hover:bg-gray-100",

                subtle:
                    "bg-gray-100 text-gray-900 hover:bg-gray-200",

                ghost:
                    "bg-transparent hover:bg-gray-100 text-gray-900",

                link: "text-blue-600 underline-offset-4 hover:underline",

                themed: "border",
            },

            size: {
                xs: "px-2.5 py-1.5 text-xs",
                sm: "px-3 py-2 text-sm",
                default: "px-4 py-2 text-sm",
                lg: "px-4 py-2 text-base",
                xl: "px-6 py-3 text-base",
            },
        },

        defaultVariants: {
            variant: "default",
            size: "default",
        },
    }
);

export interface ButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
    isLoading?: boolean;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
    startIcon?: React.ReactNode; // agregado
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    (
        {
            className,
            variant,
            size,
            isLoading = false,
            leftIcon,
            rightIcon,
            startIcon,
            children,
            type = "button",
            style,
            ...props
        },
        ref
    ) => {
        const theme = useTheme();

        let dynamicStyles: React.CSSProperties = {};

        if (variant === "contained") {
            dynamicStyles = {
                backgroundColor: theme.palette.primary.main,
                color: theme.palette.primary.contrastText,
                border: "none",
            };
        }

        if (variant === "outlined") {
            dynamicStyles = {
                backgroundColor: "transparent",
                borderColor: theme.palette.divider,
                color: theme.palette.text.primary,
            };
        }

        if (variant === "text") {
            dynamicStyles = {
                backgroundColor: "transparent",
                color: theme.palette.primary.main,
                border: "none",
            };
        }

        if (variant === "themed") {
            dynamicStyles = {
                backgroundColor: theme.palette.background.paper,
                borderColor: theme.palette.divider,
                color: theme.palette.text.primary,
            };
        }

        return (
            <button
                ref={ref}
                type={type}
                disabled={isLoading || props.disabled}
                className={cn(buttonVariants({ variant, size }), className)}
                style={{ ...dynamicStyles, ...style }}
                {...props}
            >
                <span className="flex items-center">
                    {isLoading && (
                        <svg
                            className="animate-spin -ml-1 mr-2 h-4 w-4"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                        >
                            <circle
                                className="opacity-25"
                                cx="12"
                                cy="12"
                                r="10"
                                stroke="currentColor"
                                strokeWidth="4"
                            />
                            <path
                                className="opacity-75"
                                fill="currentColor"
                                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                            />
                        </svg>
                    )}

                    {!isLoading && (startIcon || leftIcon) && (
                        <span className="mr-2">{startIcon || leftIcon}</span>
                    )}

                    {children}

                    {!isLoading && rightIcon && (
                        <span className="ml-2">{rightIcon}</span>
                    )}
                </span>
            </button>
        );
    }
);

Button.displayName = "Button";

export { Button, buttonVariants };
