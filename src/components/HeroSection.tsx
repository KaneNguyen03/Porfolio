import {
	motion,
	useReducedMotion,
	useScroll,
	useTransform,
} from "framer-motion";
import {
	ArrowRight,
	ArrowUpRight,
	Download,
	Mail,
	Pause,
	Play,
	Send,
} from "lucide-react";
import { memo, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import cvFile from "../assets/Kane_Nguyen_CV.pdf";
import { usePortfolioData } from "../data/portfolio";
import { useTranslation } from "../i18n/useTranslation";
import { EASING } from "../lib/motion";
import { cn } from "../lib/utils";
import MagneticButton from "./MagneticButton";
import StackScene from "./stack/StackScene";
import { STACK_LAYERS, type StackLayer } from "./stack/types";

const HERO_STACK = "React · Angular · Next.js · Node.js · NestJS · GraphQL · PostgreSQL · AWS";

const rise = (delay: number) => ({
	initial: { y: 12 },
	animate: { y: 0 },
	transition: { duration: 0.7, ease: EASING, delay },
});

const HeroSection = memo(() => {
	const { personalInfo, certifications } = usePortfolioData();
	const featuredCert = certifications.find((c) => c.featured);
	const { t } = useTranslation();
	const reduceMotion = useReducedMotion();
	const sectionRef = useRef<HTMLElement>(null);
	const [selected, setSelected] = useState<StackLayer>("data");
	const [hovered, setHovered] = useState<StackLayer | null>(null);
	const [pingSignal, setPingSignal] = useState(0);
	const [live, setLive] = useState(false);
	const [paused, setPaused] = useState(false);

	const { scrollYProgress } = useScroll({
		target: sectionRef,
		offset: ["start start", "end start"],
	});
	const textY = useTransform(scrollYProgress, [0, 1], [0, -60]);
	const textOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

	const active = hovered ?? selected;
	const layer = t.home.stackLayers[active];
	const sceneLabels = useMemo(
		() =>
			Object.fromEntries(
				STACK_LAYERS.map((k) => [k, t.home.stackLayers[k].label]),
			) as Record<StackLayer, string>,
		[t],
	);
	const [roleMain, roleTail] = personalInfo.title.split(/,\s*/);

	return (
		<section
			ref={sectionRef}
			className="relative isolate overflow-hidden"
			aria-labelledby="hero-title"
		>
			<div
				aria-hidden="true"
				className="dot-grid pointer-events-none absolute inset-0 -z-10"
			/>
			<div className="container-width grid min-h-[calc(100svh-4rem)] items-center gap-y-12 pb-16 pt-10 lg:grid-cols-12 lg:gap-x-10 lg:pb-12 lg:pt-6">
				<motion.div
					style={reduceMotion ? undefined : { y: textY, opacity: textOpacity }}
					className="relative z-10 min-w-0 lg:col-span-7"
				>
					<motion.p
						{...rise(0)}
						className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs uppercase tracking-[0.14em] text-muted"
					>
						<span className="inline-flex items-center gap-2.5 text-accent">
							<span className="status-dot" aria-hidden="true" />
							{t.home.heroStatus}
						</span>
						<span aria-hidden="true" className="text-faint max-sm:hidden">
							/
						</span>
						<span>{t.home.heroWhere}</span>
					</motion.p>

					<h1 id="hero-title" className="mt-6">
						<motion.span
							{...rise(0.05)}
							className="display block text-[clamp(2.75rem,7.2vw,5.5rem)] leading-[0.95]"
						>
							{personalInfo.name}
						</motion.span>
						<motion.span
							{...rise(0.12)}
							className="display mt-4 block text-[clamp(1.6rem,2.5vw,2.1rem)] font-medium leading-[1.1] tracking-[-0.025em] text-ink"
						>
							{roleMain}
							{roleTail && (
								<>
									<span className="text-faint">, </span>
									<span className="text-accent">{roleTail}</span>
								</>
							)}
						</motion.span>
					</h1>

					<motion.p
						{...rise(0.2)}
						className="mt-6 max-w-2xl text-lg leading-relaxed text-ink/90"
					>
						{t.home.heroLead}
					</motion.p>
					<motion.p
						{...rise(0.23)}
						className="mt-4 font-mono text-xs leading-relaxed tracking-[0.06em] text-ink"
					>
						{HERO_STACK}
					</motion.p>
					<motion.p
						{...rise(0.26)}
						className="mt-3 hidden max-w-2xl text-base leading-relaxed text-muted sm:block"
					>
						{t.home.heroSub}
					</motion.p>

					<motion.div
						{...rise(0.32)}
						className="mt-8 flex flex-wrap items-center gap-3"
					>
						<MagneticButton>
							<Link
								to="/projects"
								className="group inline-flex h-12 items-center gap-2 rounded-full bg-accent-fill px-6 text-sm font-semibold text-on-accent hover:bg-accent-hover"
							>
								{t.heroSection.viewProjects}
								<ArrowRight
									size={16}
									className="transition-transform duration-300 ease-orbit group-hover:translate-x-1"
								/>
							</Link>
						</MagneticButton>
						<MagneticButton>
							<a
								href={cvFile}
								download="Kane_Nguyen_CV.pdf"
								className="group inline-flex h-12 items-center gap-2 rounded-full border border-line-strong px-6 text-sm font-medium text-ink hover:border-ink"
							>
								{t.heroSection.downloadCv}
								<Download
									size={16}
									className="transition-transform duration-300 ease-orbit group-hover:translate-y-0.5"
								/>
							</a>
						</MagneticButton>
						<a
							href={`mailto:${personalInfo.email}`}
							className="group inline-flex min-h-12 items-center gap-2 px-3 text-sm font-medium text-ink"
						>
							<Mail size={16} className="text-accent" aria-hidden="true" />
							<span className="link-underline">{t.home.ctaSecondary}</span>
						</a>
					</motion.div>
					<motion.ul
						{...rise(0.4)}
						className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3"
					>
						{t.home.heroProof.map((item, i) => {
							const isCert = i === t.home.heroProof.length - 1 && featuredCert;
							const body = (
								<>
									<span className="display w-32 shrink-0 whitespace-nowrap text-[1.4rem] leading-none text-ink sm:block sm:w-auto sm:text-[1.7rem]">
										{item.value}
									</span>
									<span className="block text-sm leading-snug text-muted sm:mt-2">
										{item.label}
									</span>
								</>
							);
							return (
								<li key={item.value} className="bg-paper-2">
									{isCert ? (
										<a
											href={featuredCert.url}
											target="_blank"
											rel="noopener noreferrer"
											className="group relative flex h-full items-center gap-4 p-4 pr-9 hover:bg-line sm:block sm:p-5"
										>
											{body}
											<ArrowUpRight
												size={15}
												className="absolute right-3 top-3 text-faint transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
												aria-hidden="true"
											/>
											<span className="sr-only">
												({t.common.opensInNewTab})
											</span>
										</a>
									) : (
										<div className="flex h-full items-center gap-4 p-4 sm:block sm:p-5">
											{body}
										</div>
									)}
								</li>
							);
						})}
					</motion.ul>
				</motion.div>

				<motion.div
					{...rise(0.2)}
					className="surface relative min-w-0 overflow-hidden lg:col-span-5"
				>
					<div className="flex min-h-12 items-center border-b border-line px-4 py-2">
						<h2 className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.14em] text-ink">
							<span aria-hidden="true" className="flex gap-1">
								{STACK_LAYERS.map((k) => (
									<span
										key={k}
										className="h-2 w-2 rounded-full"
										style={{ background: `var(--layer-${k})` }}
									/>
								))}
							</span>
							{t.home.stackTitle}
						</h2>
					</div>

					<div className="relative">
						<StackScene
							labels={sceneLabels}
							active={active}
							paused={paused}
							progress={scrollYProgress}
							pingSignal={pingSignal}
							onLiveChange={setLive}
							onPick={setSelected}
							onHover={setHovered}
							className="h-[clamp(280px,72vw,340px)] w-full md:h-[clamp(320px,36vw,430px)]"
						/>
						{live && (
							<div className="absolute bottom-3 left-3 z-10 flex items-center gap-2">
								{!paused && (
									<button
										type="button"
										onClick={() => setPingSignal((n) => n + 1)}
										className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line-strong bg-paper/85 px-3.5 font-mono text-[11px] uppercase tracking-[0.12em] text-ink backdrop-blur-sm hover:border-accent hover:text-accent"
									>
										<Send size={13} aria-hidden="true" />
										{t.home.sendRequest}
									</button>
								)}
								<button
									type="button"
									aria-pressed={paused}
									onClick={() => setPaused((p) => !p)}
									className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line-strong bg-paper/85 px-3.5 font-mono text-[11px] uppercase tracking-[0.12em] text-ink backdrop-blur-sm hover:border-accent hover:text-accent"
								>
									{paused ? (
										<Play size={13} aria-hidden="true" />
									) : (
										<Pause size={13} aria-hidden="true" />
									)}
									{paused ? t.home.playMotion : t.home.pauseMotion}
									<span className="sr-only"> {t.home.motionTargetStack}</span>
								</button>
							</div>
						)}
					</div>

					<div className="border-t border-line">
						<ul className="grid grid-cols-4">
							{STACK_LAYERS.map((k, i) => (
								<li key={k} className={cn(i > 0 && "border-l border-line")}>
									<button
										type="button"
										aria-current={selected === k ? "true" : undefined}
										onPointerEnter={(e) =>
											e.pointerType === "mouse" && setHovered(k)
										}
										onPointerLeave={() => setHovered(null)}
										onFocus={() => setHovered(k)}
										onBlur={() => setHovered(null)}
										onClick={() => setSelected(k)}
										className={cn(
											"relative flex min-h-12 w-full flex-col items-start justify-center gap-0.5 px-3 py-2 text-left transition-colors hover:bg-line",
											active === k && "bg-line",
										)}
									>
										<span
											aria-hidden="true"
											className={cn(
												"absolute inset-x-0 top-0 h-0.5 transition-opacity",
												active === k ? "opacity-100" : "opacity-0",
											)}
											style={{ background: `var(--layer-${k})` }}
										/>
										<span
											className="font-mono text-[11px] tracking-[0.12em]"
											style={{ color: `var(--layer-${k})` }}
										>
											0{i + 1}
										</span>
										<span className="text-sm font-medium text-ink">
											{t.home.stackLayers[k].label}
										</span>
									</button>
								</li>
							))}
						</ul>
						<p className="sr-only" aria-live="polite">
							{`${t.home.stackLayers[selected].label}: ${t.home.stackLayers[selected].proof}`}
						</p>
						<div className="min-h-[8.5rem] border-t border-line px-4 py-4">
							<p
								className="font-mono text-[11px] uppercase tracking-[0.12em]"
								style={{ color: `var(--layer-${active})` }}
							>
								{layer.tech}
							</p>
							<p className="mt-2 text-[15px] leading-relaxed text-ink">
								{layer.proof}
							</p>
						</div>
						<p className="min-h-[3.75rem] border-t border-line px-4 py-3 text-[13px] leading-snug text-muted">
							{live ? t.home.stackHint : t.home.stackHintStatic}
						</p>
					</div>
				</motion.div>
			</div>
		</section>
	);
});

HeroSection.displayName = "HeroSection";

export default HeroSection;
