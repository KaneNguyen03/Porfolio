import { motion } from "framer-motion";
import { memo } from "react";
import CertificationCard from "../components/CertificationCard";
import CountUp from "../components/CountUp";
import PageHeader from "../components/PageHeader";
import SEO from "../components/SEO";
import { usePortfolioData } from "../data/portfolio";
import { useTranslation } from "../i18n/useTranslation";
import { EASING } from "../lib/motion";

interface SectionTitleProps {
	id: string;
	title: string;
	subtitle: string;
	count?: number;
}

const SectionTitle = ({ id, title, subtitle, count }: SectionTitleProps) => (
	<div className="mb-8 border-t border-line pt-4">
		<div className="flex items-baseline justify-between gap-4">
			<h2 id={id} className="display text-3xl md:text-4xl">
				{title}
			</h2>
			{typeof count === "number" && <span className="text-[12px] tracking-[0.02em] text-faint">{String(count).padStart(2, "0")}</span>}
		</div>
		<p className="mt-2 text-sm text-muted">{subtitle}</p>
	</div>
);

const EducationPage = () => {
	const { education, certifications, awards } = usePortfolioData();
	const { t } = useTranslation();

	const stats = [
		{ label: t.education.statDegrees, value: education.length },
		{ label: t.education.statCertifications, value: certifications.length },
		{ label: t.education.statHonors, value: awards.length },
	];

	return (
		<div className="pb-24 pt-14 sm:pt-20">
			<SEO title={t.seo.pages.education.title} description={t.seo.pages.education.description} />

			<div className="container-width">
				<PageHeader eyebrow={t.education.eyebrow} title={t.education.title} subtitle={t.education.subtitle}>
					<dl className="mt-10 grid w-full grid-cols-3 gap-px overflow-hidden rounded-xl border border-line bg-line sm:inline-grid sm:w-auto">
						{stats.map((stat) => (
							<div key={stat.label} className="flex min-w-0 flex-col-reverse bg-paper px-4 py-4 sm:px-8">
								<dt className="mt-1 text-[13px] text-muted [overflow-wrap:anywhere]">{stat.label}</dt>
								<dd className="display text-3xl">
									<CountUp value={stat.value} />
								</dd>
							</div>
						))}
					</dl>
				</PageHeader>

				<section className="mb-20" aria-labelledby="academic-title">
					<SectionTitle id="academic-title" title={t.education.academicHeading} subtitle={t.education.academicSubtitle} />
					<ol className="border-t border-line">
						{education.map((edu, i) => (
							<motion.li
								key={`${edu.institution}-${edu.period}`}
								initial={{ opacity: 0, y: 16 }}
								whileInView={{ opacity: 1, y: 0 }}
								viewport={{ once: true }}
								transition={{ duration: 0.7, ease: EASING, delay: i * 0.06 }}
								className="grid gap-3 border-b border-line py-7 md:grid-cols-12 md:gap-6"
							>
								<p className="text-[12px] tracking-[0.02em] text-muted md:col-span-3">{edu.period}</p>
								<div className="md:col-span-9">
									<p className="text-[12px] font-medium uppercase tracking-[0.1em] text-accent">{edu.institution}</p>
									<h3 className="display mt-2 text-2xl">{edu.degree}</h3>
									<div className="mt-3 flex flex-wrap gap-2">
										{edu.inProgress && (
											<span className="inline-flex items-center gap-2 rounded-full border border-accent/40 px-2.5 py-0.5 text-[12px] text-accent">
												<span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
												{t.education.inProgress}
											</span>
										)}
										{edu.gpa && <span className="chip">GPA {edu.gpa}</span>}
										{edu.honors && <span className="chip">{edu.honors}</span>}
									</div>
								</div>
							</motion.li>
						))}
					</ol>
				</section>

				<section className="mb-20" aria-labelledby="certs-title">
					<SectionTitle
						id="certs-title"
						title={t.education.certificationsHeading}
						subtitle={t.education.certificationsSubtitle}
						count={certifications.length}
					/>
					<div className="grid gap-5 md:grid-cols-2">
						{certifications.map((cert, i) => (
							<motion.div
								key={cert.url}
								initial={{ opacity: 0, y: 20 }}
								whileInView={{ opacity: 1, y: 0 }}
								viewport={{ once: true, margin: "-6% 0px" }}
								transition={{ duration: 0.7, ease: EASING, delay: (i % 2) * 0.06 }}
								className={cert.featured ? "md:col-span-2" : undefined}
							>
								<CertificationCard cert={cert} />
							</motion.div>
						))}
					</div>
				</section>

				{awards.length > 0 && (
					<section aria-labelledby="honors-title">
						<SectionTitle id="honors-title" title={t.education.honorsHeading} subtitle={t.education.honorsSubtitle} count={awards.length} />
						<ul className="border-t border-line">
							{awards.map((award, i) => (
								<motion.li
									key={`${award.name}-${award.period}-${i}`}
									initial={{ opacity: 0, y: 12 }}
									whileInView={{ opacity: 1, y: 0 }}
									viewport={{ once: true }}
									transition={{ duration: 0.6, ease: EASING, delay: i * 0.05 }}
									className="grid grid-cols-[7rem_1fr] items-baseline gap-4 border-b border-line py-5 sm:grid-cols-[10rem_1fr]"
								>
									<span className="text-[12px] tracking-[0.02em] text-muted">{award.period}</span>
									<span className="display text-xl">{award.name}</span>
								</motion.li>
							))}
						</ul>
					</section>
				)}
			</div>
		</div>
	);
};

export default memo(EducationPage);
