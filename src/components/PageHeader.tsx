import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { EASING } from "../lib/motion";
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
			{eyebrow && (
				<motion.p
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					transition={{ duration: 0.6, ease: EASING }}
					className="eyebrow border-t border-line pt-4"
				>
					{eyebrow}
				</motion.p>
			)}
			<h1 className="display mt-6 overflow-hidden pb-[0.08em] text-[clamp(2.75rem,8vw,5.75rem)] leading-[0.95]">
				<motion.span
					className="block"
					initial={{ opacity: 0, y: "40%" }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.9, ease: EASING, delay: 0.05 }}
				>
					{title}
				</motion.span>
			</h1>
			{subtitle && (
				<motion.p
					initial={{ opacity: 0, y: 12 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.8, ease: EASING, delay: 0.15 }}
					className="mt-6 max-w-2xl text-lg leading-relaxed text-muted"
				>
					{subtitle}
				</motion.p>
			)}
			{children}
		</header>
	);
}
