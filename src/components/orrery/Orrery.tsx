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
	progress: MotionValue<number>;
	briefSignal: number;
	className?: string;
}

const Orrery = memo(({ labels, highlight, progress, briefSignal, className }: OrreryProps) => {
	const { theme } = useTheme();
	const reduceMotion = usePrefersReducedMotion();
	const containerRef = useRef<HTMLDivElement>(null);
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const labelRefs = useRef<Partial<Record<OrreryKind, HTMLSpanElement | null>>>({});
	const handleRef = useRef<OrreryHandle | null>(null);
	const themeRef = useRef(theme);
	const [live, setLive] = useState(false);

	useEffect(() => {
		themeRef.current = theme;
		handleRef.current?.setTheme(theme);
	}, [theme]);

	useEffect(() => {
		handleRef.current?.setHighlight(highlight);
	}, [highlight]);

	useEffect(() => {
		if (briefSignal > 0) handleRef.current?.sendBrief();
	}, [briefSignal]);

	useMotionValueEvent(progress, "change", (v) => handleRef.current?.setScroll(v));

	useEffect(() => {
		if (reduceMotion || !canRunScene()) return;
		let cancelled = false;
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
						theme: themeRef.current,
						compact: window.matchMedia("(max-width: 767px), (pointer: coarse)").matches,
						onContextLost: () => {
							handleRef.current?.dispose();
							handleRef.current = null;
							setLive(false);
						},
					});
					if (!handle) return;
					handle.setScroll(progress.get());
					handleRef.current = handle;
					setLive(true);
				})
				.catch(() => setLive(false));
		});
		return () => {
			cancelled = true;
			cancelSchedule();
			handleRef.current?.dispose();
			handleRef.current = null;
			setLive(false);
		};
	}, [reduceMotion, progress]);

	return (
		<div
			ref={containerRef}
			aria-hidden="true"
			className={cn("relative overflow-hidden", className)}
			onPointerDown={() => handleRef.current?.sendBrief()}
		>
			<OrreryPoster
				labels={labels}
				className={cn(
					"absolute inset-0 h-full w-full transition-opacity duration-700 ease-orbit",
					live ? "opacity-0" : "opacity-100",
				)}
			/>
			<canvas
				ref={canvasRef}
				className={cn(
					"absolute inset-0 h-full w-full transition-opacity duration-1000 ease-orbit",
					live ? "opacity-100" : "opacity-0",
				)}
			/>
			{KINDS.map((kind) => (
				<span
					key={kind}
					ref={(el) => {
						labelRefs.current[kind] = el;
					}}
					className={cn(
						"pointer-events-none absolute left-0 top-0 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.18em] text-muted will-change-transform",
						kind === "brief" ? "pl-10 data-[flip=true]:pr-10" : "pl-5 data-[flip=true]:pr-5",
						"data-[flip=true]:pl-0",
						live ? "hidden md:block" : "hidden",
					)}
				>
					<span className="-translate-y-1/2 inline-block">{labels[kind]}</span>
				</span>
			))}
		</div>
	);
});

Orrery.displayName = "Orrery";

export default Orrery;
