import { useScroll } from "framer-motion";
import { ArrowRight, ArrowUpRight, Download, Pause, Play } from "lucide-react";
import { memo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import cvFile from "../assets/Kane_Nguyen_CV.pdf";
import { usePortfolioData } from "../data/portfolio";
import { useTranslation } from "../i18n/useTranslation";
import Mainline from "./mainline/Mainline";

const HeroSection = memo(() => {
	const { personalInfo, certifications } = usePortfolioData();
	const featuredCert = certifications.find((c) => c.featured);
	const { t } = useTranslation();
	const sectionRef = useRef<HTMLElement>(null);
	const [live, setLive] = useState(false);
	const [paused, setPaused] = useState(false);
	const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });

	const [role, qualifier] = personalInfo.title.split(/,\s*/);

	return (
		<section ref={sectionRef} className="relative isolate overflow-hidden" aria-labelledby="hero-title">
			<div className="container-width grid min-h-[calc(100svh-4rem)] content-center gap-y-12 pb-16 pt-8 sm:pt-12 lg:grid-cols-12 lg:gap-x-12 lg:pb-20 lg:pt-4">
				<div className="relative z-10 lg:col-span-7">
					<p className="eyebrow flex items-center gap-2.5">
						<span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
						{t.home.heroAvailability}
					</p>

					<h1 id="hero-title" className="mt-5 sm:mt-8">
						<span className="block text-lg font-medium tracking-[-0.01em] text-ink sm:text-xl">{personalInfo.name}</span>
						<span className="display mt-3 block text-[clamp(2.25rem,5.4vw,4.5rem)] leading-[1.02] text-ink">
							{role}
							{qualifier && (
								<>
									, <em className="italic">{qualifier}</em>
								</>
							)}
						</span>
					</h1>

					<p className="mt-5 max-w-[36rem] text-base leading-relaxed text-muted sm:mt-6 sm:text-lg">{t.home.heroLead}</p>
					<p className="mt-4 text-sm font-medium leading-relaxed text-ink">{t.home.heroStack}</p>

					<ul className="mt-6 grid border-t border-line sm:mt-10 sm:grid-cols-3">
						{t.home.heroProof.map((item) => (
							<li
								key={item.value}
								className="flex items-baseline gap-3 border-b border-line py-2.5 sm:block sm:border-b-0 sm:py-0 sm:pt-5 sm:pr-6"
							>
								<span className="display numeral block w-[7.25rem] shrink-0 whitespace-nowrap text-[1.5rem] leading-none text-ink sm:w-auto sm:text-[clamp(1.75rem,2.6vw,2.25rem)]">
									{item.value}
								</span>
								<span className="block text-[13px] leading-snug text-muted sm:mt-2.5">{item.label}</span>
							</li>
						))}
					</ul>

					<div className="mt-6 flex flex-wrap items-center gap-2.5 sm:mt-10 sm:gap-3">
						<Link to="/projects" className="btn-primary group max-sm:h-11 max-sm:px-5 max-sm:text-sm">
							{t.home.heroWork}
							<ArrowRight size={16} className="transition-transform duration-300 ease-orbit group-hover:translate-x-1" />
						</Link>
						<a href={cvFile} download="Kane_Nguyen_CV.pdf" className="btn-secondary group max-sm:h-11 max-sm:px-5 max-sm:text-sm">
							{t.heroSection.downloadCv}
							<Download size={16} className="transition-transform duration-300 ease-orbit group-hover:translate-y-0.5" />
						</a>
						<a href={`mailto:${personalInfo.email}`} className="inline-flex h-12 items-center px-3 text-[15px] font-medium text-ink">
							<span className="link-underline">{t.home.heroEmail}</span>
						</a>
					</div>

					{featuredCert && (
						<a
							href={featuredCert.url}
							target="_blank"
							rel="noopener noreferrer"
							className="group mt-5 inline-flex min-h-11 items-center gap-2 text-[13px] text-muted hover:text-ink"
						>
							<span className="link-underline">{t.heroSection.awsBadge}</span>
							<ArrowUpRight size={14} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
							<span className="sr-only">({t.common.opensInNewTab})</span>
						</a>
					)}
				</div>

				<figure className="relative lg:col-span-5">
					<div className="stage stage-mask -mx-5 sm:-mx-8 lg:mx-0 lg:-mr-[max(2.5rem,calc((100vw-76rem)/2+2.5rem))]">
						<Mainline
							paused={paused}
							progress={scrollYProgress}
							onLiveChange={setLive}
							className="h-[clamp(240px,62vw,420px)] w-full lg:h-[min(56svh,480px)]"
						/>
					</div>
					<figcaption className="mt-4 flex items-start justify-between gap-4 border-t border-line pt-3">
						<span className="max-w-sm text-[13px] leading-snug text-muted">{t.home.sceneCaption}</span>
						{live && (
							<button
								type="button"
								aria-pressed={paused}
								onClick={() => setPaused((p) => !p)}
								className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-2 text-[13px] font-medium text-ink hover:text-accent"
							>
								{paused ? <Play size={13} aria-hidden="true" /> : <Pause size={13} aria-hidden="true" />}
								{paused ? t.home.playMotion : t.home.pauseMotion}
								<span className="sr-only"> {t.home.motionTarget}</span>
							</button>
						)}
					</figcaption>
				</figure>
			</div>
		</section>
	);
});

HeroSection.displayName = "HeroSection";

export default HeroSection;
