import { type MotionValue, useMotionValueEvent } from "framer-motion";
import { memo, useEffect, useRef, useState } from "react";
import { useTheme } from "../../contexts/ThemeContext";
import { cn } from "../../lib/utils";
import type { StackHandle } from "./stackRenderer";
import StackPoster from "./StackPoster";
import { STACK_LAYERS, type StackLayer } from "./types";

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

interface StackSceneProps {
	labels: Record<StackLayer, string>;
	active: StackLayer | null;
	paused: boolean;
	progress: MotionValue<number>;
	pingSignal: number;
	onLiveChange: (live: boolean) => void;
	onPick: (layer: StackLayer) => void;
	onHover: (layer: StackLayer | null) => void;
	className?: string;
}

const StackScene = memo(({ labels, active, paused, progress, pingSignal, onLiveChange, onPick, onHover, className }: StackSceneProps) => {
	const { theme } = useTheme();
	const reduceMotion = usePrefersReducedMotion();
	const containerRef = useRef<HTMLDivElement>(null);
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const labelRefs = useRef<Partial<Record<StackLayer, HTMLSpanElement | null>>>({});
	const handleRef = useRef<StackHandle | null>(null);
	const latest = useRef({ theme, active, paused, onLiveChange, onPick, onHover });
	useEffect(() => {
		latest.current = { theme, active, paused, onLiveChange, onPick, onHover };
	});
	const [live, setLive] = useState(false);
	const [canvasKey, setCanvasKey] = useState(0);

	useEffect(() => {
		handleRef.current?.setTheme(theme);
	}, [theme]);

	useEffect(() => {
		handleRef.current?.setActive(active);
	}, [active]);

	useEffect(() => {
		handleRef.current?.setPaused(paused);
	}, [paused]);

	useEffect(() => {
		if (pingSignal > 0) handleRef.current?.ping();
	}, [pingSignal]);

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
			import("./stackRenderer")
				.then(({ createStack }) => {
					const canvas = canvasRef.current;
					const container = containerRef.current;
					if (cancelled || !canvas || !container) return;
					const handle = createStack({
						canvas,
						container,
						labels: labelRefs.current,
						theme: latest.current.theme,
						compact: window.matchMedia("(max-width: 767px), (pointer: coarse)").matches,
						onPick: (layer) => latest.current.onPick(layer),
						onHover: (layer) => latest.current.onHover(layer),
						onContextLost: teardown,
					});
					if (!handle) return;
					handle.setScroll(progress.get());
					handle.setActive(latest.current.active);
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
		<div ref={containerRef} aria-hidden="true" className={cn("relative overflow-hidden", live && "touch-pan-y touch-pinch-zoom select-none", className)}>
			<StackPoster
				labels={labels}
				active={active}
				className={cn("absolute inset-0 h-full w-full transition-opacity duration-700 ease-orbit", live ? "opacity-0" : "opacity-100")}
			/>
			<canvas
				key={canvasKey}
				ref={canvasRef}
				className={cn("absolute inset-0 h-full w-full transition-opacity duration-1000 ease-orbit", live ? "opacity-100" : "opacity-0")}
			/>
			{STACK_LAYERS.map((layer, i) => (
				<span
					key={layer}
					ref={(el) => {
						labelRefs.current[layer] = el;
					}}
					className={cn(
						"pointer-events-none absolute left-0 top-0 whitespace-nowrap font-mono text-[11px] uppercase leading-4 tracking-[0.16em] text-ink/75 will-change-transform",
						live ? "hidden md:block" : "hidden",
					)}
				>
					<span style={{ color: `var(--layer-${layer})` }}>0{i + 1}</span> {labels[layer]}
				</span>
			))}
		</div>
	);
});

StackScene.displayName = "StackScene";

export default StackScene;
