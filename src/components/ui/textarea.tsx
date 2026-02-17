import { type TextareaHTMLAttributes, forwardRef } from "react";
import { clsx } from "clsx";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
    label?: string;
    error?: string;
    showCount?: boolean;
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
    ({ label, error, showCount, maxLength, value, className, id, ...props }, ref) => {
        const textareaId = id || label?.toLowerCase().replace(/\s+/g, "-");
        const currentLength = typeof value === "string" ? value.length : 0;

        return (
            <div className="focus-line">
                {label && (
                    <label htmlFor={textareaId} className="label-mono block mb-1">
                        {label}
                    </label>
                )}
                <textarea
                    ref={ref}
                    id={textareaId}
                    value={value}
                    maxLength={maxLength}
                    className={clsx(
                        "input-ruled resize-y min-h-[80px]",
                        error && "border-b-danger focus:border-b-danger",
                        className
                    )}
                    {...props}
                />
                <div className="flex justify-between items-center mt-1">
                    {error && (
                        <p className="text-xs text-danger">{error}</p>
                    )}
                    {showCount && maxLength && (
                        <p className="font-mono text-xs text-graphite ml-auto">
                            {currentLength}/{maxLength}
                        </p>
                    )}
                </div>
            </div>
        );
    }
);

Textarea.displayName = "Textarea";

export { Textarea };
export type { TextareaProps };
