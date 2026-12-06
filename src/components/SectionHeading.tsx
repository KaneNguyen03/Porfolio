import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { EASING } from "../lib/motion";
import { cn } from "../lib/utils";

interface SectionHeadingProps {
	id?: string;
	index?: string;
	eyebrow: string;
	title: ReactNode;
	subtitle?: ReactNode;
	action?: ReactNode;
	className?: string;
}

export default function SectionHeading({ id, index, eyebrow, title, subtitle, action, className }: SectionHeadingProps) {
	return (
		<motion.header
			initial={{ opacity: 0, y: 24 }}
			whileInView={{ opacity: 1, y: 0 }}
			viewport={{ once: true, margin: "-12% 0px" }}
			transition={{ duration: 0.8, ease: EASING }}
			className={cn("mb-12 md:mb-16", className)}
		>
			<div className="flex items-center justify-between gap-4 border-t border-line pt-4">
				<p className="eyebrow">
					{index && <span className="mr-3 text-accent">{index}</span>}
					{eyebrow}
				</p>
				{action}
			</div>
			<div className="mt-6 grid gap-4 lg:grid-cols-12 lg:items-end">
				<h2 id={id} className="display text-[clamp(2.25rem,5.5vw,4rem)] leading-[1.02] lg:col-span-7">{title}</h2>
				{subtitle && <p className="max-w-xl text-base leading-relaxed text-muted lg:col-span-5 lg:pb-2">{subtitle}</p>}
			</div>
		</motion.header>
	);
}
