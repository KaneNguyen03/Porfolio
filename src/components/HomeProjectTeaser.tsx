import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { memo, useRef } from "react";
import { Link } from "react-router-dom";
import { usePortfolioData } from "../data/portfolio";
import { useTranslation } from "../i18n/useTranslation";
import { EASING } from "../lib/motion";
import { cn } from "../lib/utils";
import type { Project } from "../types/portfolio";
import ProjectPlaceholder from "./ProjectPlaceholder";
import SectionHeading from "./SectionHeading";

const FEATURED = [
	{ name: "B-eInvoice – AP Automation for Enterprises", agents: false, playable: false },
	{ name: "Poke Life v2 – Agent-built Rebuild", agents: true, playable: false },
	{ name: "Neon Arcade – Rust + WebAssembly Game Hub", agents: true, playable: true },
	{ name: "Moon Rabbit Tea Garden – Cozy Idle Game in Unity", agents: true, playable: true },
];

interface WorkRowProps {
	project: Project;
	index: number;
	total: number;
	agents: boolean;
	playable: boolean;
}

const WorkRow = ({ project, index, total, agents, playable }: WorkRowProps) => {
	const { t } = useTranslation();
	const reduceMotion = useReducedMotion();
	const ref = useRef<HTMLElement>(null);
	const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
	const imageY = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);
	const [title, subtitle] = project.name.split(/\s+[–-]\s+/);
	const flip = index % 2 === 1;

	return (
		<article ref={ref} className="grid items-center gap-8 border-t border-line py-12 md:py-16 lg:grid-cols-12 lg:gap-12">
			<motion.div
				initial={reduceMotion ? false : { clipPath: "inset(10% 8% 10% 8% round 18px)", opacity: 0.4 }}
				whileInView={{ clipPath: "inset(0% 0% 0% 0% round 18px)", opacity: 1 }}
				viewport={{ once: true, margin: "-15% 0px" }}
				transition={{ duration: 1.1, ease: EASING }}
				className={cn("group relative overflow-hidden rounded-[18px] border border-line bg-paper-2 lg:col-span-7", flip && "lg:order-2")}
			>
				{project.image ? (
					<motion.img
						src={project.image}
						alt={title}
						loading="lazy"
						decoding="async"
						style={reduceMotion ? undefined : { y: imageY }}
						className="aspect-[16/10] w-full scale-[1.14] object-cover transition-transform duration-[1.2s] ease-orbit group-hover:scale-[1.18]"
					/>
				) : (
					<ProjectPlaceholder title={title} period={project.period} className="aspect-[16/10] w-full" />
				)}
			</motion.div>

			<motion.div
				initial={{ opacity: 0, y: 24 }}
				whileInView={{ opacity: 1, y: 0 }}
				viewport={{ once: true, margin: "-15% 0px" }}
				transition={{ duration: 0.9, ease: EASING, delay: 0.1 }}
				className={cn("min-w-0 lg:col-span-5", flip && "lg:order-1")}
			>
				<div className="flex flex-wrap items-center gap-x-4 gap-y-2">
					<span className="font-mono text-[11px] tracking-[0.18em] text-faint">
						{String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
					</span>
					{agents && (
						<span className="inline-flex items-center gap-2 rounded-full border border-line px-2.5 py-0.5 font-mono text-[11px] text-accent">
							<span className="h-1.5 w-1.5 rounded-full bg-accent-fill" aria-hidden="true" />
							{t.home.builtWithAgents}
						</span>
					)}
				</div>
				<h3 className="display mt-4 text-[clamp(2rem,4vw,3rem)] leading-[1.02]">{title}</h3>
				{subtitle && <p className="mt-2 text-base text-muted">{subtitle}</p>}
				<p className="mt-5 text-[15px] leading-relaxed text-ink/85">{project.responsibilities[0]}</p>
				<p className="mt-5 font-mono text-[11px] leading-6 tracking-wide text-muted">
					{project.period} <span className="text-faint">·</span> {project.technologies.slice(0, 5).join(" · ")}
				</p>
				<div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
					{project.liveDemo && (
						<a
							href={project.liveDemo}
							target="_blank"
							rel="noopener noreferrer"
							className={cn(
								"group/link inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2.5 font-medium",
								playable ? "bg-accent-fill text-on-accent hover:bg-accent-hover" : "border border-line-strong text-ink hover:border-ink",
							)}
						>
							{playable ? t.home.playInBrowser : t.common.liveDemo}
							<ArrowUpRight size={15} className="transition-transform duration-300 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5" />
							<span className="sr-only">
								{title} ({t.common.opensInNewTab})
							</span>
						</a>
					)}
					{project.github && (
						<a href={project.github} target="_blank" rel="noopener noreferrer" className="group/link inline-flex min-h-11 items-center gap-1.5 text-ink">
							<span className="link-underline">{t.common.sourceCode}</span>
							<ArrowUpRight size={14} className="text-faint" />
							<span className="sr-only">
								{title} ({t.common.opensInNewTab})
							</span>
						</a>
					)}
					<Link to="/projects" className="group/link inline-flex min-h-11 items-center gap-1.5 text-muted hover:text-ink">
						<span className="link-underline">{t.common.readMore}</span>
						<ArrowRight size={14} className="transition-transform duration-300 group-hover/link:translate-x-0.5" />
						<span className="sr-only">: {title}</span>
					</Link>
				</div>
			</motion.div>
		</article>
	);
};

const HomeProjectTeaser = memo(() => {
	const { projects } = usePortfolioData();
	const { t } = useTranslation();
	const rows = FEATURED.map((f) => ({ ...f, project: projects.find((p) => p.name === f.name) })).filter(
		(r): r is typeof r & { project: Project } => Boolean(r.project),
	);

	if (rows.length === 0) return null;

	return (
		<section className="section-padding pt-0" aria-labelledby="work-title">
			<div className="container-width">
				<SectionHeading
					id="work-title"
					index="02"
					eyebrow={t.home.workEyebrow}
					title={t.home.selectedWork}
					subtitle={t.home.selectedWorkSubtitle}
					action={
						<Link to="/projects" className="group hidden items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-ink sm:inline-flex">
							<span className="link-underline">{t.home.viewAllProjects}</span>
							<ArrowRight size={13} className="transition-transform duration-300 group-hover:translate-x-0.5" />
						</Link>
					}
					className="mb-4 md:mb-6"
				/>
				{rows.map((row, i) => (
					<WorkRow key={row.name} project={row.project} index={i} total={rows.length} agents={row.agents} playable={row.playable} />
				))}
				<div className="flex flex-wrap gap-3 border-t border-line pt-8">
					<Link to="/projects" className="group inline-flex h-12 items-center gap-2 rounded-full bg-accent-fill px-6 text-sm font-medium text-on-accent hover:bg-accent-hover">
						{t.home.viewAllProjects}
						<ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
					</Link>
					<Link to="/experience" className="group inline-flex h-12 items-center gap-2 rounded-full border border-line-strong px-6 text-sm font-medium text-ink hover:border-ink">
						{t.home.fullExperienceTimeline}
						<ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
					</Link>
				</div>
			</div>
		</section>
	);
});

HomeProjectTeaser.displayName = "HomeProjectTeaser";

export default HomeProjectTeaser;
