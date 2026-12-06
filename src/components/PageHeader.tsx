import type { ReactNode } from "react";
import { cn } from "../lib/utils";

interface PageHeaderProps {
	eyebrow?: string;
	title: string;
	subtitle?: ReactNode;
	children?: ReactNode;
	className?: string;
}

export default function PageHeader({ eyebrow, title, subtitle, children, className }: PageHeaderProps) {
	return (
		<header className={cn("mb-16 md:mb-20", className)}>
			{eyebrow && <p className="eyebrow border-t border-line pt-4">{eyebrow}</p>}
			<h1 className="display mt-6 text-[clamp(2.5rem,6.5vw,4.75rem)] leading-[1]">{title}</h1>
			{subtitle && <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">{subtitle}</p>}
			{children}
		</header>
	);
}
