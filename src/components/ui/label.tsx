import type * as React from "react";

import { cn } from "../../lib/utils";

interface LabelProps {
	htmlFor: string;
	children: React.ReactNode;
	className?: string;
}

const Label = ({ htmlFor, children, className }: LabelProps) => (
	<label htmlFor={htmlFor} className={cn("font-mono text-[11px] uppercase leading-none tracking-[0.14em] text-muted", className)}>
		{children}
	</label>
);

export { Label };
