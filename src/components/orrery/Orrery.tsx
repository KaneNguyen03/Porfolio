import { type MotionValue, useMotionValueEvent } from "framer-motion";
import { memo, useEffect, useRef, useState } from "react";
import { useTheme } from "../../contexts/ThemeContext";
import { cn } from "../../lib/utils";
import type { OrreryHandle } from "./orreryScene";
import OrreryPoster from "./OrreryPoster";
import type { OrreryKind } from "./types";

const KINDS: OrreryKind[] = ["brief", "builders", "reviewer", "gate"];

function canRunScene(): boolean {
	const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
	if (nav.connection?.saveData) return false;
	if (nav.deviceMemory !== undefined && nav.deviceMemory <= 2) return false;
	if ((navigator.hardwareConcurrency || 4) <= 2) return false;
	try {
		const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
		if (!gl) return false;
		gl.getExtension("WEBGL_lose_context")?.loseContext();
		return true;
	} catch {
		return false;
	}
}

const REDUCE_QUERY = "(prefers-reduced-motion: reduce)";

function usePrefersReducedMotion(): boolean {
	const [reduce, setReduce] = useState(() => window.matchMedia(REDUCE_QUERY).matches);
	useEffect(() => {
		const mq = window.matchMedia(REDUCE_QUERY);
		const onChange = () => setReduce(mq.matches);
		mq.addEventListener("change", onChange);
		return () => mq.removeEventListener("change", onChange);
	}, []);
	return reduce;
}

function whenIdleAfterLoad(cb: () => void): () => void {
	let idleId = 0;
	let timeoutId = 0;
	const go = () => {
		if (typeof window.requestIdleCallback === "function") idleId = window.requestIdleCallback(cb, { timeout: 1500 });
		else timeoutId = window.setTimeout(cb, 300);
	};
	if (document.readyState === "complete") go();
	else window.addEventListener("load", go, { once: true });
	return () => {
		window.removeEventListener("load", go);
		if (idleId) window.cancelIdleCallback(idleId);
		if (timeoutId) window.clearTimeout(timeoutId);
	};
}

interface OrreryProps {
	labels: Record<OrreryKind, string>;
	highlight: OrreryKind | null;
	paused: boolean;
	progress: MotionValue<number>;
	briefSignal: number;
	onLiveChange: (live: boolean) => void;
	className?: string;
}

const Orrery = memo(({ labels, highlight, paused, progress, briefSignal, onLiveChange, className }: OrreryProps) => {
	const { theme } = useTheme();
	const reduceMotion = usePrefersReducedMotion();
	const containerRef = useRef<HTMLDivElement>(null);
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const labelRefs = useRef<Partial<Record<OrreryKind, HTMLSpanElement | null>>>({});
	const leaderRefs = useRef<Partial<Record<OrreryKind, SVGLineElement | null>>>({});
	const handleRef = useRef<OrreryHandle | null>(null);
	const latest = useRef({ theme, highlight, paused, onLiveChange });
	useEffect(() => {
		latest.current = { theme, highlight, paused, onLiveChange };
	});
	const [live, setLive] = useState(false);
	const [canvasKey, setCanvasKey] = useState(0);

	useEffect(() => {
		handleRef.current?.setTheme(theme);
	}, [theme]);

	useEffect(() => {
		handleRef.current?.setHighlight(highlight);
	}, [highlight]);

	useEffect(() => {
		handleRef.current?.setPaused(paused);
	}, [paused]);

	useEffect(() => {
		if (briefSignal > 0) handleRef.current?.sendBrief();
	}, [briefSignal]);

	useEffect(() => {
		latest.current.onLiveChange(live);
	}, [live]);

	useMotionValueEvent(progress, "change", (v) => handleRef.current?.setScroll(v));

	useEffect(() => {
		if (reduceMotion || !canRunScene()) return;
		let cancelled = false;
		const teardown = () => {
			handleRef.current?.dispose();
			handleRef.current = null;
			setLive(false);
			setCanvasKey((k) => k + 1);
		};
		const cancelSchedule = whenIdleAfterLoad(() => {
			import("./orreryScene")
				.then(({ createOrrery }) => {
					const canvas = canvasRef.current;
					const container = containerRef.current;
					if (cancelled || !canvas || !container) return;
					const handle = createOrrery({
						canvas,
						container,
						labels: labelRefs.current,
						leaders: leaderRefs.current,
						theme: latest.current.theme,
						compact: window.matchMedia("(max-width: 767px), (pointer: coarse)").matches,
						onContextLost: teardown,
					});
					if (!handle) return;
					handle.setScroll(progress.get());
					handle.setHighlight(latest.current.highlight);
					handle.setPaused(latest.current.paused);
					handleRef.current = handle;
					setLive(true);
				})
				.catch(() => setLive(false));
		});
		return () => {
			cancelled = true;
			cancelSchedule();
			if (handleRef.current) teardown();
		};
	}, [reduceMotion, progress]);

	return (
		<div
			ref={containerRef}
			aria-hidden="true"
			className={cn("relative overflow-hidden", live && "cursor-crosshair", className)}
			onClick={live ? () => handleRef.current?.sendBrief() : undefined}
		>
			<OrreryPoster
				labels={labels}
				className={cn(
					"absolute inset-0 h-full w-full transition-opacity duration-700 ease-orbit",
					live ? "opacity-0" : "opacity-100",
				)}
			/>
			<canvas
				key={canvasKey}
				ref={canvasRef}
				className={cn(
					"absolute inset-0 h-full w-full transition-opacity duration-1000 ease-orbit",
					live ? "opacity-100" : "opacity-0",
				)}
			/>
			<svg className={cn("pointer-events-none absolute inset-0 h-full w-full", live ? "max-md:hidden" : "hidden")}>
				{KINDS.map((kind) => (
					<line
						key={kind}
						ref={(el) => {
							leaderRefs.current[kind] = el;
						}}
						stroke="var(--muted)"
						strokeOpacity="0.45"
						strokeDasharray="2 3"
					/>
				))}
			</svg>
			{KINDS.map((kind) => (
				<span
					key={kind}
					data-orrery-label={kind}
					ref={(el) => {
						labelRefs.current[kind] = el;
					}}
					className={cn(
						"pointer-events-none absolute left-0 top-0 whitespace-nowrap font-mono text-[10px] uppercase leading-4 tracking-[0.18em] text-muted will-change-transform",
						live ? "hidden md:block" : "hidden",
					)}
				>
					{labels[kind]}
				</span>
			))}
		</div>
	);
});

Orrery.displayName = "Orrery";

export default Orrery;
