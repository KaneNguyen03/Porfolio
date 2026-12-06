import { type MotionValue, useMotionValueEvent } from "framer-motion";
import { memo, useEffect, useRef, useState } from "react";
import { useTheme } from "../../contexts/ThemeContext";
import { cn } from "../../lib/utils";
import type { MainlineHandle } from "./mainlineScene";
import MainlinePoster from "./MainlinePoster";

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

interface MainlineProps {
	paused: boolean;
	progress: MotionValue<number>;
	onLiveChange: (live: boolean) => void;
	className?: string;
}

const Mainline = memo(({ paused, progress, onLiveChange, className }: MainlineProps) => {
	const { theme } = useTheme();
	const reduceMotion = usePrefersReducedMotion();
	const containerRef = useRef<HTMLDivElement>(null);
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const handleRef = useRef<MainlineHandle | null>(null);
	const latest = useRef({ theme, paused, onLiveChange });
	useEffect(() => {
		latest.current = { theme, paused, onLiveChange };
	});
	const [live, setLive] = useState(false);
	const [canvasKey, setCanvasKey] = useState(0);

	useEffect(() => {
		handleRef.current?.setTheme(theme);
	}, [theme]);

	useEffect(() => {
		handleRef.current?.setPaused(paused);
	}, [paused]);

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
			import("./mainlineScene")
				.then(({ createMainline }) => {
					const canvas = canvasRef.current;
					const container = containerRef.current;
					if (cancelled || !canvas || !container) return;
					const handle = createMainline({
						canvas,
						container,
						theme: latest.current.theme,
						compact: window.matchMedia("(max-width: 767px), (pointer: coarse)").matches,
						onContextLost: teardown,
					});
					if (!handle) return;
					handle.setScroll(progress.get());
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
		<div ref={containerRef} aria-hidden="true" className={cn("relative overflow-hidden", className)}>
			<MainlinePoster
				className={cn("absolute inset-0 h-full w-full transition-opacity duration-700 ease-orbit", live ? "opacity-0" : "opacity-100")}
			/>
			<canvas
				key={canvasKey}
				ref={canvasRef}
				className={cn("absolute inset-0 h-full w-full transition-opacity duration-1000 ease-orbit", live ? "opacity-100" : "opacity-0")}
			/>
		</div>
	);
});

Mainline.displayName = "Mainline";

export default Mainline;
