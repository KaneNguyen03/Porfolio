import { ArrowRight } from "lucide-react";
import { memo } from "react";
import { Link } from "react-router-dom";
import { usePortfolioData } from "../data/portfolio";
import { useTranslation } from "../i18n/useTranslation";
import SectionHeading from "./SectionHeading";

const HomeExperience = memo(() => {
	const { workExperience } = usePortfolioData();
	const { t } = useTranslation();

	if (workExperience.length === 0) return null;

	return (
		<section className="section-padding pt-0" aria-labelledby="experience-title">
			<div className="container-width">
				<SectionHeading
					id="experience-title"
					eyebrow={t.home.experienceEyebrow}
					title={t.home.experienceTitle}
					subtitle={t.home.experienceSubtitle}
					action={
						<Link to="/experience" className="group hidden min-h-11 items-center gap-1.5 text-[13px] font-medium text-ink sm:inline-flex">
							<span className="link-underline">{t.home.fullExperienceTimeline}</span>
							<ArrowRight size={14} className="transition-transform duration-300 group-hover:translate-x-0.5" />
						</Link>
					}
				/>
				<ol className="border-t border-line">
					{workExperience.map((exp) => (
						<li key={`${exp.company}-${exp.period}`} className="grid gap-x-10 gap-y-3 border-b border-line py-8 md:grid-cols-12">
							<p className="numeral text-[13px] text-muted md:col-span-3 md:pt-1.5">{exp.period}</p>
							<div className="md:col-span-4">
								<h3 className="display text-[1.75rem] leading-tight">{exp.company}</h3>
								<p className="mt-1 text-[15px] text-ink">{exp.position}</p>
								{exp.clients && exp.clients.length > 0 && (
									<p className="mt-2 text-[13px] leading-snug text-muted">
										{t.experience.clientsLabel} {exp.clients.join(", ")}
									</p>
								)}
							</div>
							<p className="text-[15px] leading-relaxed text-ink/85 md:col-span-5 md:pt-1.5">{exp.responsibilities[0]}</p>
						</li>
					))}
				</ol>
				<Link to="/experience" className="btn-secondary group mt-8">
					{t.home.fullExperienceTimeline}
					<ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
				</Link>
			</div>
		</section>
	);
});

HomeExperience.displayName = "HomeExperience";

export default HomeExperience;
