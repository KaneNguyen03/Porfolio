import { memo } from "react";
import { STACK_LAYERS, type StackLayer } from "./types";

const S = 80;
const CX = 300;
const CY = 292;
const H = 1.5;
const T = 0.13;
const COS = Math.cos(Math.PI / 6);

const pt = (x: number, y: number, z: number) => `${(CX + (x - z) * S * COS).toFixed(1)},${(CY + (x + z) * S * 0.5 - y * S).toFixed(1)}`;
const poly = (corners: Array<[number, number, number]>) => corners.map(([x, y, z]) => pt(x, y, z)).join(" ");

interface StackPosterProps {
	labels: Record<StackLayer, string>;
	active: StackLayer | null;
	className?: string;
}

const StackPoster = memo(({ labels, active, className }: StackPosterProps) => (
	<svg viewBox="0 0 720 580" preserveAspectRatio="xMidYMid meet" className={className} aria-hidden="true" focusable="false">
		{[...STACK_LAYERS].reverse().map((layer) => {
			const i = STACK_LAYERS.indexOf(layer);
			const lift = active === layer ? 0.55 : 0;
			const y = (1.5 - i) * 1.02 + (active === layer ? 0.1 : 0);
			const dx = lift;
			const top = y + T;
			const bot = y - T;
			const stroke = `var(--layer-${layer})`;
			const dim = active && active !== layer ? 0.35 : 1;
			const [lx, ly] = pt(H + dx + 0.2, y, -H).split(",").map(Number);
			return (
				<g key={layer} opacity={dim}>
					<polygon points={poly([[-H + dx, bot, H], [H + dx, bot, H], [H + dx, top, H], [-H + dx, top, H]])} fill="var(--paper-2)" stroke={stroke} strokeOpacity="0.55" />
					<polygon points={poly([[H + dx, bot, -H], [H + dx, bot, H], [H + dx, top, H], [H + dx, top, -H]])} fill="var(--paper)" stroke={stroke} strokeOpacity="0.55" />
					<polygon points={poly([[-H + dx, top, -H], [H + dx, top, -H], [H + dx, top, H], [-H + dx, top, H]])} fill="var(--paper-2)" stroke={stroke} strokeWidth="1.5" />
					<polygon
						points={poly([[-H * 0.62 + dx, top, -H * 0.62], [H * 0.62 + dx, top, -H * 0.62], [H * 0.62 + dx, top, H * 0.62], [-H * 0.62 + dx, top, H * 0.62]])}
						fill="none"
						stroke={stroke}
						strokeOpacity="0.4"
						strokeDasharray="3 4"
					/>
					<text x={lx + 8} y={ly + 4} fontFamily="var(--font-mono)" fontSize="13" letterSpacing="1.6" fill="var(--muted)" className="max-md:hidden">
						{`0${i + 1}  ${labels[layer].toUpperCase()}`}
					</text>
				</g>
			);
		})}
	</svg>
));

StackPoster.displayName = "StackPoster";

export default StackPoster;
