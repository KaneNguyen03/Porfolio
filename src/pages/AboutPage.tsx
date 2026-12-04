import { motion } from "framer-motion";
import { memo } from "react";
import avatarImage from "../assets/ava.jpg";
import PageHeader from "../components/PageHeader";
import SEO from "../components/SEO";
import { usePortfolioData } from "../data/portfolio";
import { useTranslation } from "../i18n/useTranslation";
import { calculateExperienceYears } from "../lib/experience";
import { EASING } from "../lib/motion";

const AboutPage = () => {
	const { personalInfo, skills, awards, workExperience } = usePortfolioData();
	const { t } = useTranslation();

	const experienceYears = calculateExperienceYears(workExperience);
	const technologiesCount = new Set(
		[...skills.programmingLanguages, ...skills.frontend, ...skills.backend, ...skills.databases, ...skills.devops, ...skills.vcs, ...skills.architecture]
			.map((item) => item.trim())
			.filter(Boolean),
	).size;

	const skillCategories = [
		{ title: t.about.skillCategories.languages, skills: skills.programmingLanguages },
		{ title: t.about.skillCategories.frontend, skills: skills.frontend },
		{ title: t.about.skillCategories.backend, skills: skills.backend },
		{ title: t.about.skillCategories.databases, skills: skills.databases },
		{ title: t.about.skillCategories.environment, skills: skills.devops },
		{ title: t.about.skillCategories.tools, skills: skills.vcs },
		{ title: t.about.skillCategories.architecture, skills: skills.architecture },
	];

	const stats = [
		{ label: t.about.statExperience, value: `${experienceYears}+ Yrs` },
		{ label: t.about.statStack, value: `${technologiesCount}+ Techs` },
		{ label: t.about.statBasedIn, value: personalInfo.location },
		{ label: t.about.statRole, value: t.about.roleValue },
	];

	return (
		<div className="pb-24 pt-14 sm:pt-20">
			<SEO title={t.seo.pages.about.title} description={t.seo.pages.about.description} />

			<div className="container-width">
				<div className="grid gap-12 lg:grid-cols-12">
					<div className="lg:col-span-8">
						<PageHeader eyebrow={t.about.eyebrow} title={t.about.title} subtitle={personalInfo.objective} className="mb-0 md:mb-0" />
					</div>
					<motion.figure
						initial={{ opacity: 0, clipPath: "inset(12% 12% 12% 12% round 24px)" }}
						animate={{ opacity: 1, clipPath: "inset(0% 0% 0% 0% round 24px)" }}
						transition={{ duration: 1.1, ease: EASING, delay: 0.1 }}
						className="relative self-start overflow-hidden rounded-3xl border border-line lg:col-span-4 lg:mt-14"
					>
						<img src={avatarImage} alt={personalInfo.name} className="aspect-[4/5] w-full object-cover" />
						<figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0b0d10]/80 to-transparent p-5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#ede9e0]">
							{personalInfo.name}
						</figcaption>
					</motion.figure>
				</div>

				<dl className="mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-4">
					{stats.map((stat, i) => (
						<motion.div
							key={stat.label}
							initial={{ opacity: 0, y: 16 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ duration: 0.7, ease: EASING, delay: 0.2 + i * 0.06 }}
							className="bg-paper p-5 sm:p-6"
						>
							<dt className="eyebrow">{stat.label}</dt>
							<dd className="display mt-3 text-xl leading-tight sm:text-2xl">{stat.value}</dd>
						</motion.div>
					))}
				</dl>

				<section className="mt-24" aria-labelledby="skills-title">
					<h2 id="skills-title" className="eyebrow border-t border-line pt-4">
						{t.about.sectionSkills}
					</h2>
					<div className="mt-8 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
						{skillCategories.map((cat, i) => (
							<motion.div
								key={cat.title}
								initial={{ opacity: 0, y: 20 }}
								whileInView={{ opacity: 1, y: 0 }}
								viewport={{ once: true, margin: "-8% 0px" }}
								transition={{ duration: 0.7, ease: EASING, delay: (i % 3) * 0.06 }}
							>
								<h3 className="display text-2xl">{cat.title}</h3>
								<ul className="mt-4 flex flex-wrap gap-1.5">
									{cat.skills.map((s) => (
										<li key={s} className="chip">
											{s}
										</li>
									))}
								</ul>
							</motion.div>
						))}
					</div>
				</section>

				{awards.length > 0 && (
					<section className="mt-24" aria-labelledby="awards-title">
						<h2 id="awards-title" className="eyebrow border-t border-line pt-4">
							{t.about.sectionAwards}
						</h2>
						<ul className="mt-4">
							{awards.map((a, i) => (
								<motion.li
									key={`${a.name}-${a.period}`}
									initial={{ opacity: 0, y: 12 }}
									whileInView={{ opacity: 1, y: 0 }}
									viewport={{ once: true }}
									transition={{ duration: 0.6, ease: EASING, delay: i * 0.05 }}
									className="grid grid-cols-[7rem_1fr] items-baseline gap-4 border-b border-line py-5 sm:grid-cols-[10rem_1fr]"
								>
									<span className="font-mono text-[11px] tracking-wide text-muted">{a.period}</span>
									<span className="display text-xl">{a.name}</span>
								</motion.li>
							))}
						</ul>
					</section>
				)}
			</div>
		</div>
	);
};

export default memo(AboutPage);
