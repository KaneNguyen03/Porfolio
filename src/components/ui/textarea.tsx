import * as React from "react";

import { cn } from "../../lib/utils";

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
	({ className, ...props }, ref) => {
		return (
			<textarea
				className={cn(
					"flex min-h-[120px] w-full rounded-xl border border-line-strong bg-paper-2 px-3.5 py-2 text-[15px] text-ink placeholder:text-faint focus-visible:border-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-fill/60 disabled:cursor-not-allowed disabled:opacity-50",
					className,
				)}
				ref={ref}
				{...props}
			/>
		);
	},
);
Textarea.displayName = "Textarea";

export { Textarea };
