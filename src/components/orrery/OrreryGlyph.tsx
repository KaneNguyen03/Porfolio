import type { OrreryKind } from "./types";

interface OrreryGlyphProps {
	kind: OrreryKind;
	className?: string;
}

export default function OrreryGlyph({ kind, className }: OrreryGlyphProps) {
	return (
		<svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
			{kind === "brief" && (
				<>
					<circle cx="12" cy="12" r="4.5" fill="var(--ink)" />
					<circle cx="12" cy="12" r="8.5" fill="none" stroke="var(--ink)" strokeOpacity="0.4" />
				</>
			)}
			{kind === "builders" && (
				<>
					<ellipse cx="12" cy="12" rx="10" ry="5" fill="none" stroke="var(--ink)" strokeOpacity="0.4" />
					<circle cx="4.2" cy="14.8" r="2" fill="var(--ink)" />
					<circle cx="14" cy="7.1" r="2" fill="var(--ink)" />
					<circle cx="19.6" cy="15.2" r="2" fill="var(--ink)" />
				</>
			)}
			{kind === "reviewer" && (
				<>
					<circle cx="12" cy="12" r="4.5" fill="var(--accent-fill)" />
					<ellipse cx="12" cy="12" rx="9.5" ry="3.4" fill="none" stroke="var(--accent-fill)" strokeWidth="1.3" transform="rotate(-18 12 12)" />
				</>
			)}
			{kind === "gate" && (
				<>
					<circle cx="12" cy="12" r="9" fill="none" stroke="var(--ink)" strokeOpacity="0.5" strokeDasharray="2.2 1.8" />
					<path d="M12 3a9 9 0 0 1 8.2 5.3" fill="none" stroke="var(--pass-fill)" strokeWidth="2" strokeLinecap="round" />
					<circle cx="12" cy="12" r="1.6" fill="var(--ink)" />
				</>
			)}
		</svg>
	);
}
