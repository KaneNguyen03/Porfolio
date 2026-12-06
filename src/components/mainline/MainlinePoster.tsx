import { memo } from "react";

const BRANCHES = [
	{ opacity: 0.61, d: "M-248 700L-226 673L-204 645L-179 616L-152 588L-124 559L-95 530L-62 502L-24 477L19 455L63 437L108 423L152 414L194 410L232 411L267 416L298 423L326 434L347 448L363 465L376 483L388 500L400 518L408 535L416 552" },
	{ opacity: 0.54, d: "M-4 646L5 620L13 596L22 572L33 549L44 526L55 504L68 484L84 467L104 453L126 442L148 433L172 428L196 426L221 427L246 430L270 436L293 445L315 456L336 469L356 484L376 500L395 515L414 532L432 549" },
	{ opacity: 0.57, d: "M154 610L168 588L180 566L194 544L209 522L224 500L239 478L255 457L272 436L290 416L310 398L333 383L356 371L379 361L402 353L425 348L448 346L469 348L490 351L509 357L526 365L543 374L557 385L569 399L579 413" },
	{ opacity: 0.52, d: "M400 556L403 547L407 538L410 529L413 520L417 511L421 503L425 494L429 486L433 478L437 469L441 461L446 453L451 445L456 438L462 431L468 425L474 420L481 415L488 411L496 407L503 404L511 401L518 399L526 398" },
];

const RINGS = [
	{ cx: 366, cy: 469, angle: 52, accent: false },
	{ cx: 340, cy: 472, angle: 36, accent: false },
	{ cx: 579, cy: 413, angle: 57, accent: true },
	{ cx: 630, cy: 433, angle: 45, accent: false },
];

const MainlinePoster = memo(({ className }: { className?: string }) => (
	<svg viewBox="0 0 800 860" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true" focusable="false">
		<g fill="none" strokeLinecap="round" strokeLinejoin="round">
			{BRANCHES.map((b) => (
				<path key={b.d.slice(0, 12)} d={b.d} stroke="var(--ink)" strokeOpacity={b.opacity} strokeWidth="2.2" />
			))}
			{RINGS.map((r) => (
				<ellipse
					key={r.cx}
					cx={r.cx}
					cy={r.cy}
					rx="5.5"
					ry="17"
					transform={`rotate(${r.angle} ${r.cx} ${r.cy})`}
					stroke={r.accent ? "var(--accent)" : "var(--ink)"}
					strokeOpacity={r.accent ? 1 : 0.45}
					strokeWidth="2"
				/>
			))}
			<path d="M-50 656L850 456" stroke="var(--ink)" strokeOpacity="0.88" strokeWidth="3.4" />
			<path d="M432 549L554 521" stroke="var(--accent)" strokeWidth="3.6" />
		</g>
		<circle cx="416" cy="552" r="5" fill="var(--ink)" />
		<circle cx="432" cy="549" r="5" fill="var(--accent)" />
		<circle cx="654" cy="499" r="4.5" fill="var(--ink)" fillOpacity="0.75" />
		<circle cx="797" cy="467" r="4" fill="var(--ink)" fillOpacity="0.6" />
		<circle cx="579" cy="413" r="6" fill="var(--ink)" />
		<circle cx="526" cy="398" r="6" fill="var(--ink)" />
	</svg>
));

MainlinePoster.displayName = "MainlinePoster";

export default MainlinePoster;
