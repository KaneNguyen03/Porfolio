interface ProjectPlaceholderProps {
	title: string;
	period: string;
	className?: string;
}

export default function ProjectPlaceholder({ title, period, className }: ProjectPlaceholderProps) {
	return (
		<div className={`relative flex flex-col justify-between overflow-hidden p-6 sm:p-8 ${className ?? ""}`}>
			<svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
				<g fill="none" stroke="var(--ink)" strokeLinecap="round">
					<path d="M120 150L400 116" strokeOpacity="0.5" strokeWidth="1.5" />
					<path d="M170 144C196 62 270 50 312 125" strokeOpacity="0.28" />
					<path d="M250 135C266 96 312 90 340 121" strokeOpacity="0.28" />
					<ellipse cx="294" cy="88" rx="5" ry="9" transform="rotate(48 294 88)" stroke="var(--accent)" strokeWidth="1.5" />
				</g>
				<circle cx="312" cy="125" r="3.5" fill="var(--ink)" />
				<circle cx="372" cy="119" r="3" fill="var(--ink)" fillOpacity="0.6" />
			</svg>
			<span className="relative text-[12px] font-medium uppercase tracking-[0.1em] text-muted">{period}</span>
			<span className="display relative text-[clamp(2.25rem,5vw,4.25rem)] leading-none text-ink">{title}</span>
		</div>
	);
}
