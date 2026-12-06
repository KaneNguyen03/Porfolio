import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { memo } from "react";
import { Link } from "react-router-dom";
import { usePortfolioData } from "../data/portfolio";
import { useTranslation } from "../i18n/useTranslation";
import { EASING } from "../lib/motion";
import { cn } from "../lib/utils";
import SectionHeading from "./SectionHeading";

const SPANS = ["lg:col-span-4", "lg:col-span-2", "lg:col-span-3", "lg:col-span-3"];

const HomeImpactStats = memo(() => {
	const { workExperience } = usePortfolioData();
	const { t } = useTranslation();

	return (
		<section className="section-padding pt-8 md:pt-12" aria-labelledby="record-title">
			<div className="container-width">
				<SectionHeading
					id="record-title"
					index="01"
					eyebrow={t.home.recordEyebrow}
					title={t.home.recordTitle}
					action={
						<Link to="/experience" className="group hidden items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-ink sm:inline-flex">
							<span className="link-underline">{t.home.fullExperienceTimeline}</span>
							<ArrowRight size={13} className="transition-transform duration-300 group-hover:translate-x-0.5" />
						</Link>
					}
				/>

				<ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
					{t.home.impact.map((item, i) => (
						<motion.li
							key={item.value}
							initial={{ opacity: 0, y: 20 }}
							whileInView={{ opacity: 1, y: 0 }}
							viewport={{ once: true, margin: "-10% 0px" }}
							transition={{ duration: 0.7, ease: EASING, delay: i * 0.06 }}
							className={cn("surface flex flex-col justify-between gap-8 p-6 sm:p-8", SPANS[i], i === 0 && "sm:col-span-2")}
						>
							<p
								className={cn(
									"display leading-none",
									i === 0 ? "text-[clamp(3rem,7vw,5.5rem)] text-accent" : "text-[clamp(2.25rem,4vw,3.25rem)] text-ink",
								)}
							>
								{item.value}
							</p>
							<div>
								<p className="max-w-xl text-base leading-relaxed text-ink/85">{item.label}</p>
								<p className="mt-3 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">{item.source}</p>
							</div>
						</motion.li>
					))}
				</ul>

				<ol className="mt-12 grid border-t border-line sm:grid-cols-2 lg:grid-cols-4">
					{workExperience.map((exp) => (
						<li key={exp.company} className="border-b border-line py-5 pr-6 lg:border-b-0">
							<p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">{exp.period}</p>
							<p className="display mt-2 text-xl text-ink">{exp.company}</p>
							<p className="mt-1 text-sm text-muted">{exp.position}</p>
						</li>
					))}
				</ol>
			</div>
		</section>
	);
});

HomeImpactStats.displayName = "HomeImpactStats";

export default HomeImpactStats;
