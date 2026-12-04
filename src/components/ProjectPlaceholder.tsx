interface ProjectPlaceholderProps {
	title: string;
	period: string;
	className?: string;
}

export default function ProjectPlaceholder({ title, period, className }: ProjectPlaceholderProps) {
	return (
		<div className={`relative flex flex-col justify-between overflow-hidden p-6 sm:p-8 ${className ?? ""}`}>
			<svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
				<g fill="none" stroke="var(--ink)" strokeOpacity="0.14">
					<ellipse cx="300" cy="150" rx="70" ry="30" />
					<ellipse cx="300" cy="150" rx="120" ry="52" />
					<ellipse cx="300" cy="150" rx="170" ry="74" strokeDasharray="4 5" />
				</g>
				<g className="orbit-spin" style={{ transformOrigin: "300px 150px" }}>
					<circle cx="420" cy="150" r="5" fill="var(--ink)" />
				</g>
				<circle cx="300" cy="150" r="13" fill="var(--ink)" />
				<circle cx="208" cy="118" r="8" fill="var(--accent-fill)" />
			</svg>
			<span className="relative font-mono text-[11px] uppercase tracking-[0.18em] text-muted">{period}</span>
			<span className="display relative text-[clamp(2.25rem,5vw,4.25rem)] leading-none text-ink">{title}</span>
		</div>
	);
}
