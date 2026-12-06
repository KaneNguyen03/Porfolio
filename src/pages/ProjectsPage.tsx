import { motion } from "framer-motion";
import { ArrowUpRight, Github, Network, Play } from "lucide-react";
import { memo, useState } from "react";
import ArchitectureModal from "../components/ArchitectureModal";
import PageHeader from "../components/PageHeader";
import ProjectPlaceholder from "../components/ProjectPlaceholder";
import SEO from "../components/SEO";
import { usePortfolioData } from "../data/portfolio";
import { useTranslation } from "../i18n/useTranslation";
import { EASING } from "../lib/motion";
import { cn } from "../lib/utils";
import type { Project } from "../types/portfolio";

const YouTubeEmbed = ({ url, title, poster, playLabel }: { url: string; title: string; poster?: string; playLabel: string }) => {
	const [isPlaying, setIsPlaying] = useState(false);
	let videoId = "";
	try {
		const urlObj = new URL(url);
		if (url.includes("youtube.com") || url.includes("youtu.be")) {
			videoId = urlObj.searchParams.get("v") || url.split("/").pop() || "";
		}
	} catch {
		return null;
	}

	if (!videoId) {
		return poster ? <img src={poster} alt={title} loading="lazy" decoding="async" className="aspect-[16/10] w-full object-cover" /> : null;
	}

	if (isPlaying) {
		return (
			<iframe
				src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
				title={title}
				className="aspect-[16/10] w-full"
				allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope"
				allowFullScreen
			/>
		);
	}

	return (
		<button type="button" onClick={() => setIsPlaying(true)} aria-label={playLabel} className="group/play relative block aspect-[16/10] w-full overflow-hidden bg-ink focus-visible:outline-none">
			<img
				src={poster || `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`}
				alt=""
				loading="lazy"
				decoding="async"
				className="h-full w-full object-cover"
			/>
			<span className="absolute inset-0 flex items-center justify-center forced-colors:forced-color-adjust-none group-focus-visible/play:outline-2 group-focus-visible/play:outline-offset-[-4px] group-focus-visible/play:outline-accent group-focus-visible/play:outline-solid group-focus-visible/play:inset-ring-6 group-focus-visible/play:inset-ring-paper">
				<span className="flex h-14 w-14 items-center justify-center rounded-full bg-paper text-ink shadow-lg transition-transform duration-300 group-hover/play:scale-110">
					<Play size={20} className="ml-0.5 fill-current" />
				</span>
			</span>
		</button>
	);
};

const PROJECT_FILTERS = ["All", "React", "Next.js", "NestJS", "Node.js", "AWS", "GraphQL", "PostgreSQL"];

const ProjectsPage = () => {
	const { projects } = usePortfolioData();
	const { t } = useTranslation();
	const [filter, setFilter] = useState("All");
	const [archProject, setArchProject] = useState<Project | null>(null);

	const filtered =
		filter === "All" ? projects : projects.filter((p) => p.technologies.some((tech) => tech.toLowerCase().includes(filter.toLowerCase())));

	return (
		<div className="pb-24 pt-14 sm:pt-20">
			<SEO title={t.seo.pages.projects.title} description={t.seo.pages.projects.description} />
			<ArchitectureModal project={archProject} onClose={() => setArchProject(null)} />

			<div className="container-width">
				<PageHeader eyebrow={t.projects.eyebrow} title={t.projects.title} subtitle={t.projects.subtitle} className="mb-10 md:mb-12" />

				<div className="mb-10 flex flex-wrap gap-2" role="group" aria-label={t.common.technologies}>
					{PROJECT_FILTERS.map((c) => (
						<button
							key={c}
							type="button"
							onClick={() => setFilter(c)}
							aria-pressed={filter === c}
							className={cn(
								"relative min-h-9 rounded-full border px-3.5 text-[12px] tracking-[0.02em]",
								filter === c ? "border-ink text-paper" : "border-line text-muted hover:border-line-strong hover:text-ink",
							)}
						>
							{filter === c && (
								<motion.span layoutId="project-filter" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
							)}
							<span className="relative">{c === "All" ? t.common.all : c}</span>
						</button>
					))}
				</div>

				<div className="grid gap-6 md:grid-cols-2">
					{filtered.map((project, i) => {
						const [title, subtitle] = project.name.split(/\s+[–-]\s+/);
						const wide = filter === "All" && i === 0;
						return (
							<motion.article
								key={project.name}
								initial={{ opacity: 0, y: 24 }}
								whileInView={{ opacity: 1, y: 0 }}
								viewport={{ once: true, margin: "-8% 0px" }}
								transition={{ duration: 0.7, ease: EASING, delay: (i % 2) * 0.06 }}
								className={cn("group flex flex-col overflow-hidden rounded-2xl border border-line bg-paper-2", wide && "md:col-span-2 lg:grid lg:grid-cols-2")}
							>
								<div className="relative overflow-hidden border-b border-line lg:border-b-0">
									{project.liveDemo ? (
										<YouTubeEmbed url={project.liveDemo} title={project.name} poster={project.image} playLabel={t.common.playVideo(project.name)} />
									) : project.image ? (
										<img
											src={project.image}
											alt={project.name}
											loading="lazy"
											decoding="async"
											className={cn("aspect-[16/10] w-full object-cover transition-transform duration-[1.2s] ease-orbit group-hover:scale-[1.04]", wide && "lg:aspect-auto lg:h-full")}
										/>
									) : (
										<ProjectPlaceholder title={title} period={project.period} className="aspect-[16/10] w-full" />
									)}
								</div>
								<div className="flex flex-1 flex-col p-6 sm:p-7">
									<p className="text-[12px] tracking-[0.04em] text-faint">
										{String(projects.indexOf(project) + 1).padStart(2, "0")} · {project.period}
									</p>
									<h2 className={cn("display mt-3 leading-[1.05] text-ink", wide ? "text-[clamp(2rem,3.5vw,2.75rem)]" : "text-3xl")}>{title}</h2>
									{subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
									<p className="mt-4 text-[15px] leading-relaxed text-ink/85">{project.role}</p>
									<ul className="mt-5 mb-6 flex flex-wrap gap-1.5">
										{project.technologies.map((tech) => (
											<li key={tech} className="chip">
												{tech}
											</li>
										))}
									</ul>
									<div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-line pt-4">
										<button
											type="button"
											onClick={() => setArchProject(project)}
											className="inline-flex min-h-10 items-center gap-2 text-[12px] font-medium uppercase tracking-[0.1em] text-ink hover:text-accent"
										>
											<Network size={14} />
											{t.common.viewArchitecture}
										</button>
										<span className="ml-auto flex items-center gap-1">
											{project.github && (
												<a
													href={project.github}
													target="_blank"
													rel="noopener noreferrer"
													aria-label={`${project.name} – GitHub (${t.common.opensInNewTab})`}
													className="inline-flex h-10 w-10 items-center justify-center rounded-full text-muted hover:bg-ink/[0.06] hover:text-ink"
												>
													<Github size={18} />
												</a>
											)}
											{project.liveDemo && (
												<a
													href={project.liveDemo}
													target="_blank"
													rel="noopener noreferrer"
													aria-label={`${project.name} – ${t.common.liveDemo} (${t.common.opensInNewTab})`}
													className="inline-flex h-10 w-10 items-center justify-center rounded-full text-muted hover:bg-ink/[0.06] hover:text-ink"
												>
													<ArrowUpRight size={18} />
												</a>
											)}
										</span>
									</div>
								</div>
							</motion.article>
						);
					})}
				</div>
			</div>
		</div>
	);
};

export default memo(ProjectsPage);
