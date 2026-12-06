interface ProjectPlaceholderProps {
	title: string;
	period: string;
	className?: string;
}

export default function ProjectPlaceholder({ title, period, className }: ProjectPlaceholderProps) {
	return (
		<div className={`relative flex flex-col justify-between overflow-hidden p-6 sm:p-8 ${className ?? ""}`}>
			<div aria-hidden="true" className="dot-grid absolute inset-0" />
			<svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
				{(["cloud", "data", "api", "interface"] as const).map((layer, i) => (
					<path
						key={layer}
						d={`M300 ${150 - i * 30}l90 -40l-90 -40l-90 40z`}
						fill="var(--paper-2)"
						stroke={`var(--layer-${layer})`}
						strokeOpacity={i === 3 ? 1 : 0.55}
						strokeWidth="1.5"
						strokeLinejoin="round"
					/>
				))}
			</svg>
			<span className="relative font-mono text-[11px] uppercase tracking-[0.18em] text-muted">{period}</span>
			<span className="display relative text-[clamp(2.25rem,5vw,4.25rem)] leading-none text-ink">{title}</span>
		</div>
	);
}
