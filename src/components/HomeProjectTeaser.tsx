import { ArrowRight, ArrowUpRight } from "lucide-react";
import { memo } from "react";
import { Link } from "react-router-dom";
import { usePortfolioData } from "../data/portfolio";
import { useTranslation } from "../i18n/useTranslation";
import { cn } from "../lib/utils";
import type { Project } from "../types/portfolio";
import ProjectPlaceholder from "./ProjectPlaceholder";
import SectionHeading from "./SectionHeading";

const FEATURED = [
	{ name: "B-eInvoice – AP Automation for Enterprises", agents: false, playable: false },
	{ name: "Neon Arcade – Rust + WebAssembly Game Hub", agents: true, playable: true },
	{ name: "Moon Rabbit Tea Garden – Cozy Idle Game in Unity", agents: true, playable: true },
	{ name: "Poke Life v2 – Agent-built Rebuild", agents: true, playable: false },
];

interface WorkRowProps {
	project: Project;
	flip: boolean;
	agents: boolean;
	playable: boolean;
	highlights?: string[];
}

const WorkRow = ({ project, flip, agents, playable, highlights }: WorkRowProps) => {
	const { t } = useTranslation();
	const [title, subtitle] = project.name.split(/\s+[–-]\s+/);

	return (
		<article className="grid items-center gap-8 border-t border-line py-12 md:py-16 lg:grid-cols-12 lg:gap-14">
			<div className={cn("group overflow-hidden rounded-xl border border-line bg-paper-2 lg:col-span-7", flip && "lg:order-2")}>
				{project.image ? (
					<img
						src={project.image}
						alt={title}
						loading="lazy"
						decoding="async"
						className="aspect-[16/10] w-full object-cover transition-transform duration-700 ease-orbit group-hover:scale-[1.02]"
					/>
				) : (
					<ProjectPlaceholder title={title} period={project.period} className="aspect-[16/10] w-full" />
				)}
			</div>

			<div className={cn("min-w-0 lg:col-span-5", flip && "lg:order-1")}>
				<p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted">
					<span>{project.period}</span>
					{agents && (
						<>
							<span aria-hidden="true" className="text-faint">
								·
							</span>
							<span className="text-ink">{t.home.builtWithAgents}</span>
						</>
					)}
				</p>
				<h3 className="display mt-3 text-[clamp(1.875rem,3.4vw,2.625rem)] leading-[1.05]">{title}</h3>
				{subtitle && <p className="mt-1.5 text-base text-muted">{subtitle}</p>}
				{highlights && highlights.length > 0 && (
					<ul className="mt-6 flex flex-wrap gap-2">
						{highlights.map((h) => (
							<li key={h} className="numeral rounded-full border border-line-strong px-3 py-1 text-[13px] font-medium text-ink">
								{h}
							</li>
						))}
					</ul>
				)}
				<p className="mt-5 text-[15px] leading-relaxed text-ink/85">{project.responsibilities[0]}</p>
				<p className="mt-5 text-[13px] leading-6 text-muted">{project.technologies.slice(0, 6).join(" · ")}</p>
				<div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 text-[15px]">
					{project.liveDemo && (
						<a
							href={project.liveDemo}
							target="_blank"
							rel="noopener noreferrer"
							className="group/link inline-flex min-h-11 items-center gap-2 rounded-full border border-line-strong px-5 font-medium text-ink hover:border-ink"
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
			</div>
		</article>
	);
};

const HomeProjectTeaser = memo(() => {
	const { projects, workExperience } = usePortfolioData();
	const { t } = useTranslation();
	const rows = FEATURED.map((f) => ({ ...f, project: projects.find((p) => p.name === f.name) })).filter(
		(r): r is typeof r & { project: Project } => Boolean(r.project),
	);

	if (rows.length === 0) return null;

	return (
		<section className="section-padding pt-8 md:pt-12" aria-labelledby="work-title">
			<div className="container-width">
				<SectionHeading
					id="work-title"
					eyebrow={t.home.workEyebrow}
					title={t.home.selectedWork}
					subtitle={t.home.selectedWorkSubtitle}
					action={
						<Link to="/projects" className="group hidden min-h-11 items-center gap-1.5 text-[13px] font-medium text-ink sm:inline-flex">
							<span className="link-underline">{t.home.viewAllProjects}</span>
							<ArrowRight size={14} className="transition-transform duration-300 group-hover:translate-x-0.5" />
						</Link>
					}
					className="mb-4 md:mb-6"
				/>
				{rows.map((row, i) => (
					<WorkRow
						key={row.name}
						project={row.project}
						flip={i % 2 === 1}
						agents={row.agents}
						playable={row.playable}
						highlights={i === 0 ? workExperience[0]?.highlights : undefined}
					/>
				))}
				<div className="flex flex-wrap gap-3 border-t border-line pt-8">
					<Link to="/projects" className="btn-primary group">
						{t.home.viewAllProjects}
						<ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
					</Link>
				</div>
			</div>
		</section>
	);
});

HomeProjectTeaser.displayName = "HomeProjectTeaser";

export default HomeProjectTeaser;
