import { motion, useScroll, useSpring } from "framer-motion";
import { memo, useRef } from "react";
import PageHeader from "../components/PageHeader";
import SEO from "../components/SEO";
import { usePortfolioData } from "../data/portfolio";
import { useTranslation } from "../i18n/useTranslation";
import { calculateExperienceYears } from "../lib/experience";
import { EASING } from "../lib/motion";

const ExperiencePage = () => {
	const { workExperience } = usePortfolioData();
	const { t } = useTranslation();
	const listRef = useRef<HTMLOListElement>(null);
	const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 70%", "end 60%"] });
	const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 32, restDelta: 0.001 });

	const years = calculateExperienceYears(workExperience);
	const companyCount = workExperience.length;
	const clientCount = new Set(workExperience.flatMap((e) => e.clients ?? [])).size;

	return (
		<div className="pb-24 pt-14 sm:pt-20">
			<SEO title={t.seo.pages.experience.title} description={t.seo.pages.experience.description} />

			<div className="container-width">
				<PageHeader eyebrow={t.experience.eyebrow} title={t.experience.title} subtitle={t.experience.subtitle}>
					<p className="mt-6 font-mono text-[12px] tracking-wide text-ink">{t.experience.yearsCompaniesClients(years, companyCount, clientCount)}</p>
				</PageHeader>

				<div className="relative">
					<span aria-hidden="true" className="absolute left-[7px] top-3 bottom-3 w-px bg-line md:left-[calc(25%+7px)]" />
					<motion.span
						aria-hidden="true"
						style={{ scaleY: progress }}
						className="absolute left-[7px] top-3 bottom-3 w-px origin-top bg-pass-fill md:left-[calc(25%+7px)]"
					/>
					<ol ref={listRef} className="space-y-16">
						{workExperience.map((exp, i) => (
							<motion.li
								key={`${exp.company}-${exp.period}`}
								initial={{ opacity: 0, y: 24 }}
								whileInView={{ opacity: 1, y: 0 }}
								viewport={{ once: true, margin: "-10% 0px" }}
								transition={{ duration: 0.8, ease: EASING }}
								className="relative grid gap-4 pl-10 md:grid-cols-4 md:gap-10 md:pl-0"
							>
								<span
									aria-hidden="true"
									className={`absolute left-0 top-1.5 h-[15px] w-[15px] rounded-full border-2 border-paper md:left-[25%] ${i === 0 ? "bg-accent-fill" : "bg-ink"}`}
								/>
								<div className="md:pr-8 md:text-right">
									<p className="font-mono text-[11px] tracking-[0.14em] text-muted">{exp.period}</p>
									<p className="display mt-2 text-3xl">{exp.company}</p>
								</div>
								<div className="md:col-span-3 md:pl-10">
									<h2 className="text-lg font-medium text-ink">{exp.position}</h2>
									{exp.clients && exp.clients.length > 0 && (
										<p className="mt-2 text-sm text-muted">
											<span className="mr-1 font-mono text-[11px] uppercase tracking-[0.14em] text-faint">{t.experience.clientsLabel}</span>
											{exp.clients.join(", ")}
										</p>
									)}
									{exp.highlights && exp.highlights.length > 0 && (
										<ul className="mt-5 flex flex-wrap gap-2">
											{exp.highlights.map((h, hi) => (
												<li key={hi} className="rounded-full border border-pass-fill/50 px-3 py-1 font-mono text-[11px] text-pass">
													{h}
												</li>
											))}
										</ul>
									)}
									<ul className="mt-6 space-y-3">
										{exp.responsibilities.map((item, idx) => (
											<li key={idx} className="grid grid-cols-[1rem_1fr] gap-2 text-[15px] leading-relaxed text-ink/85">
												<span aria-hidden="true" className="mt-[0.7em] h-px w-2.5 bg-faint" />
												<span>{item}</span>
											</li>
										))}
									</ul>
								</div>
							</motion.li>
						))}
					</ol>
				</div>
			</div>
		</div>
	);
};

export default memo(ExperiencePage);
