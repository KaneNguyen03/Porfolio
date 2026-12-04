import { memo } from "react";
import type { OrreryKind } from "./types";

const CX = 400;
const CY = 262;
const SQUASH = 0.48;
const SCALE = 100;

const project = (r: number, a: number) => ({
	x: CX + Math.cos(a) * r * SCALE,
	y: CY + Math.sin(a) * r * SCALE * SQUASH,
});

const ellipse = (r: number) => ({ cx: CX, cy: CY, rx: r * SCALE, ry: r * SCALE * SQUASH });

const arcPath = (r: number, a0: number, a1: number) => {
	const steps = 24;
	let d = "";
	for (let i = 0; i <= steps; i++) {
		const p = project(r, a0 + ((a1 - a0) * i) / steps);
		d += `${i === 0 ? "M" : "L"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
	}
	return d;
};

const ticks = Array.from({ length: 72 }, (_, i) => {
	const a = (i / 72) * Math.PI * 2;
	const inner = project(3.59, a);
	const outer = project(i % 6 === 0 ? 3.81 : 3.66, a);
	return `M${inner.x.toFixed(1)} ${inner.y.toFixed(1)}L${outer.x.toFixed(1)} ${outer.y.toFixed(1)}`;
}).join("");

const builders = [
	{ r: 1.15, a: 0.6 },
	{ r: 1.6, a: 2.7 },
	{ r: 2.05, a: 4.3 },
];
const reviewer = project(2.8, 5.55);
const builderC = project(2.05, 4.3);
const gateHit = project(3.55, 5.75);

interface OrreryPosterProps {
	labels: Record<OrreryKind, string>;
	className?: string;
}

const OrreryPoster = memo(({ labels, className }: OrreryPosterProps) => (
	<svg viewBox="0 0 800 524" preserveAspectRatio="xMidYMid meet" className={className} aria-hidden="true" focusable="false">
		<g fill="none" stroke="var(--ink)">
			{[0.75, 1.5, 2.25, 3.0].map((r) => (
				<ellipse key={r} {...ellipse(r)} strokeOpacity="0.07" />
			))}
			{builders.map((b) => (
				<ellipse key={b.r} {...ellipse(b.r)} strokeOpacity="0.22" />
			))}
			<ellipse {...ellipse(2.8)} stroke="var(--accent-fill)" strokeOpacity="0.4" />
			<ellipse {...ellipse(3.55)} strokeOpacity="0.45" strokeDasharray="6 5" />
			<path d={ticks} strokeOpacity="0.35" />
			<ellipse {...ellipse(0.42)} strokeOpacity="0.35" />
			<path d={arcPath(3.56, 5.75, 6.6)} stroke="var(--pass-fill)" strokeWidth="2" strokeLinecap="round" />
			<path
				d={`M${builderC.x} ${builderC.y}Q${(builderC.x + reviewer.x) / 2} ${Math.min(builderC.y, reviewer.y) - 70} ${reviewer.x} ${reviewer.y}`}
				stroke="var(--accent-fill)"
				strokeOpacity="0.7"
				strokeDasharray="2 5"
				strokeLinecap="round"
			/>
			<path
				d={`M${reviewer.x} ${reviewer.y}Q${(reviewer.x + gateHit.x) / 2} ${Math.min(reviewer.y, gateHit.y) - 36} ${gateHit.x} ${gateHit.y}`}
				stroke="var(--pass-fill)"
				strokeOpacity="0.8"
				strokeDasharray="2 5"
				strokeLinecap="round"
			/>
		</g>
		<circle cx={CX} cy={CY} r="22" fill="var(--ink)" />
		{builders.map((b) => {
			const p = project(b.r, b.a);
			return <circle key={b.r} cx={p.x} cy={p.y} r="7" fill="var(--ink)" />;
		})}
		<circle cx={reviewer.x} cy={reviewer.y} r="14" fill="var(--accent-fill)" />
		<ellipse cx={reviewer.x} cy={reviewer.y} rx="25" ry="9" fill="none" stroke="var(--accent-fill)" strokeWidth="1.5" transform={`rotate(-14 ${reviewer.x} ${reviewer.y})`} />
		<circle cx={gateHit.x} cy={gateHit.y} r="5" fill="var(--pass-fill)" />
		<g fontFamily="var(--font-mono)" fontSize="13" letterSpacing="1.5" fill="var(--muted)">
			<text x={CX + 32} y={CY - 18}>{labels.brief.toUpperCase()}</text>
			<text x={builderC.x + 14} y={builderC.y - 10}>{labels.builders.toUpperCase()}</text>
			<text x={reviewer.x - 32} y={reviewer.y - 14} textAnchor="end">{labels.reviewer.toUpperCase()}</text>
			<text x={gateHit.x - 14} y={gateHit.y + 34} textAnchor="end">{labels.gate.toUpperCase()}</text>
		</g>
	</svg>
));

OrreryPoster.displayName = "OrreryPoster";

export default OrreryPoster;
