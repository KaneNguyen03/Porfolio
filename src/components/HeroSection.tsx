import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, ArrowUpRight, Download, Pause, Play } from "lucide-react";
import { memo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import cvFile from "../assets/Kane_Nguyen_CV.pdf";
import { usePortfolioData } from "../data/portfolio";
import { useTranslation } from "../i18n/useTranslation";
import { EASING } from "../lib/motion";
import { cn } from "../lib/utils";
import MagneticButton from "./MagneticButton";
import Orrery from "./orrery/Orrery";
import OrreryGlyph from "./orrery/OrreryGlyph";
import type { OrreryKind } from "./orrery/types";

const KINDS: OrreryKind[] = ["brief", "builders", "reviewer", "gate"];

const rise = (delay: number) => ({
	initial: { opacity: 0, y: 18 },
	animate: { opacity: 1, y: 0 },
	transition: { duration: 0.9, ease: EASING, delay },
});

const HeroSection = memo(() => {
	const { personalInfo, certifications } = usePortfolioData();
	const featuredCert = certifications.find((c) => c.featured);
	const { t } = useTranslation();
	const reduceMotion = useReducedMotion();
	const sectionRef = useRef<HTMLElement>(null);
	const [highlight, setHighlight] = useState<OrreryKind | null>(null);
	const [pinned, setPinned] = useState<OrreryKind | null>(null);
	const [briefSignal, setBriefSignal] = useState(0);
	const [live, setLive] = useState(false);
	const [paused, setPaused] = useState(false);

	const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
	const textY = useTransform(scrollYProgress, [0, 1], [0, -80]);
	const textOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);
	const orreryOpacity = useTransform(scrollYProgress, [0.2, 1], [1, 0.15]);

	const active = highlight ?? pinned;
	const nameParts = personalInfo.name.match(/^(\S+)\s+(\(\S+\))\s+(.+)$/);

	return (
		<section ref={sectionRef} className="relative isolate overflow-hidden" aria-labelledby="hero-title">
			<div className="container-width relative flex min-h-[calc(100svh-4rem)] flex-col pb-14 lg:justify-center lg:pt-6">
				<div className="grid items-center lg:grid-cols-12">
				<motion.div
					style={reduceMotion ? undefined : { opacity: orreryOpacity }}
					className="-mx-4 h-[clamp(250px,70vw,420px)] sm:-mx-6 lg:order-last lg:col-span-6 lg:-mr-[max(2rem,calc((100vw-72rem)/2+2rem))] lg:ml-0 lg:h-[min(72svh,640px)]"
				>
					<Orrery
						labels={t.home.orreryLabels}
						highlight={active}
						paused={paused}
						progress={scrollYProgress}
						briefSignal={briefSignal}
						onLiveChange={setLive}
						className="h-full w-full"
					/>
				</motion.div>
				<motion.div style={reduceMotion ? undefined : { y: textY, opacity: textOpacity }} className="relative z-10 max-w-2xl lg:col-span-6 lg:max-w-none lg:pr-4">
					<motion.p {...rise(0)} className="eyebrow flex flex-wrap items-center gap-x-3 gap-y-1">
						<span className="status-dot" aria-hidden="true" />
						<span>{personalInfo.title}</span>
						<span className="whitespace-nowrap">
							<span aria-hidden="true" className="mr-3 text-faint">/</span>
							{personalInfo.location}
						</span>
					</motion.p>

					<h1 id="hero-title" className="display mt-6 text-[clamp(3rem,10.5vw,6.75rem)] leading-[0.9]">
						{nameParts ? (
							<>
								<span className="block overflow-hidden pb-[0.06em]">
									<motion.span className="block" {...rise(0.05)}>
										{nameParts[1]} <em className="text-accent">{nameParts[2]}</em>
									</motion.span>
								</span>{" "}
								<span className="block overflow-hidden pb-[0.08em]">
									<motion.span className="block" {...rise(0.12)}>
										{nameParts[3]}
									</motion.span>
								</span>
							</>
						) : (
							personalInfo.name
						)}
					</h1>

					<motion.p {...rise(0.25)} className="mt-7 max-w-xl text-lg leading-relaxed text-ink sm:text-xl">
						{t.home.heroLead}
					</motion.p>
					<motion.p {...rise(0.32)} className="mt-3 max-w-xl text-base text-muted">
						{t.home.heroSub}
					</motion.p>

					<motion.div {...rise(0.4)} className="mt-9 flex flex-wrap items-center gap-3">
						<MagneticButton>
							<Link
								to="/projects"
								className="group inline-flex h-12 items-center gap-2 rounded-full bg-ink px-6 text-sm font-medium text-paper hover:bg-accent-fill hover:text-[#121417]"
							>
								{t.heroSection.viewProjects}
								<ArrowRight size={16} className="transition-transform duration-300 ease-orbit group-hover:translate-x-1" />
							</Link>
						</MagneticButton>
						<MagneticButton>
							<a
								href={cvFile}
								download="Kane_Nguyen_CV.pdf"
								className="group inline-flex h-12 items-center gap-2 rounded-full border border-line-strong px-6 text-sm font-medium text-ink hover:border-ink"
							>
								{t.heroSection.downloadCv}
								<Download size={16} className="transition-transform duration-300 ease-orbit group-hover:translate-y-0.5" />
							</a>
						</MagneticButton>
						{featuredCert && (
							<a
								href={featuredCert.url}
								target="_blank"
								rel="noopener noreferrer"
								className="group inline-flex min-h-12 items-center gap-2 px-2 font-mono text-[11px] uppercase tracking-[0.14em] text-muted hover:text-ink"
							>
								<span className="h-2 w-2 rounded-full bg-accent-fill" aria-hidden="true" />
								<span className="link-underline">{t.heroSection.awsBadge}</span>
								<ArrowUpRight size={13} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
								<span className="sr-only">({t.common.opensInNewTab})</span>
							</a>
						)}
					</motion.div>
				</motion.div>
				</div>

				<motion.div {...rise(0.55)} className="relative z-10 mt-14 lg:mt-10">
					<div className="flex min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-line pb-2">
						<h2 className="eyebrow">{t.home.legendTitle}</h2>
						{live && (
							<div className="flex items-center gap-5">
								{!paused && (
									<button
										type="button"
										onClick={() => setBriefSignal((n) => n + 1)}
										className="group inline-flex min-h-9 items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ink hover:text-accent"
									>
										<span className="inline-block h-0 w-0 border-y-[5px] border-l-[8px] border-y-transparent border-l-current transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden="true" />
										{t.home.sendBrief}
									</button>
								)}
								<button
									type="button"
									aria-pressed={paused}
									onClick={() => setPaused((p) => !p)}
									className="inline-flex min-h-9 items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ink hover:text-accent"
								>
									{paused ? <Play size={12} aria-hidden="true" /> : <Pause size={12} aria-hidden="true" />}
									{paused ? t.home.playMotion : t.home.pauseMotion}
									<span className="sr-only"> {t.home.motionTargetOrrery}</span>
								</button>
							</div>
						)}
					</div>
					<ul className="grid grid-cols-1 gap-x-6 sm:grid-cols-2 lg:grid-cols-4">
						{KINDS.map((kind) => {
							const item = t.home.legend[kind];
							const isActive = active === kind;
							return (
								<li key={kind} className="border-b border-line lg:border-b-0">
									<button
										type="button"
										aria-pressed={pinned === kind}
										onPointerEnter={(e) => e.pointerType === "mouse" && setHighlight(kind)}
										onPointerLeave={() => setHighlight(null)}
										onFocus={() => setHighlight(kind)}
										onBlur={() => setHighlight(null)}
										onClick={() => setPinned((p) => (p === kind ? null : kind))}
										className="group flex w-full items-start gap-3 py-4 text-left"
									>
										<OrreryGlyph
											kind={kind}
											className={cn("mt-0.5 h-5 w-5 shrink-0 transition-opacity duration-300", active && !isActive ? "opacity-30" : "opacity-100")}
										/>
										<span className="min-w-0">
											<span className="block font-mono text-[11px] uppercase tracking-[0.16em] text-ink">{item.label}</span>
											<span className="mt-1 block text-sm leading-snug text-muted">{item.body}</span>
										</span>
									</button>
								</li>
							);
						})}
					</ul>
				</motion.div>
			</div>
		</section>
	);
});

HeroSection.displayName = "HeroSection";

export default HeroSection;
