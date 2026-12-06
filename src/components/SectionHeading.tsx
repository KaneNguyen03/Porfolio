import type { ReactNode } from "react";
import { cn } from "../lib/utils";

interface SectionHeadingProps {
	id?: string;
	eyebrow: string;
	title: ReactNode;
	subtitle?: ReactNode;
	action?: ReactNode;
	className?: string;
}

export default function SectionHeading({ id, eyebrow, title, subtitle, action, className }: SectionHeadingProps) {
	return (
		<header className={cn("mb-12 md:mb-16", className)}>
			<div className="flex min-h-11 items-center justify-between gap-4 border-t border-line pt-4">
				<p className="eyebrow">{eyebrow}</p>
				{action}
			</div>
			<div className="mt-5 grid gap-4 lg:grid-cols-12 lg:items-end lg:gap-10">
				<h2 id={id} className="display text-[clamp(2rem,4.2vw,3.25rem)] leading-[1.05] lg:col-span-7">
					{title}
				</h2>
				{subtitle && <p className="max-w-xl text-base leading-relaxed text-muted lg:col-span-5 lg:pb-1.5">{subtitle}</p>}
			</div>
		</header>
	);
}
