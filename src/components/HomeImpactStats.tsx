import { motion } from "framer-motion";
import { ArrowRight, Pause, Play } from "lucide-react";
import { memo, useState } from "react";
import { Link } from "react-router-dom";
import { usePortfolioData } from "../data/portfolio";
import { useTranslation } from "../i18n/useTranslation";
import { EASING } from "../lib/motion";
import SectionHeading from "./SectionHeading";

const HomeImpactStats = memo(() => {
	const { workExperience } = usePortfolioData();
	const { t } = useTranslation();
	const latest = workExperience[0];
	const highlights = latest?.highlights ?? [];
	const [paused, setPaused] = useState(false);

	if (!latest || highlights.length === 0) return null;

	const roles = workExperience.map((exp) => `${exp.company} — ${exp.position}`);

	return (
		<section className="section-padding pt-0" aria-labelledby="record-title">
			<div className="container-width">
				<SectionHeading
					id="record-title"
					index="03"
					eyebrow={t.home.recordEyebrow}
					title={t.home.recordTitle}
					action={
						<Link to="/experience" className="group hidden items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-ink sm:inline-flex">
							<span className="link-underline">{t.home.fullExperienceTimeline}</span>
							<ArrowRight size={13} className="transition-transform duration-300 group-hover:translate-x-0.5" />
						</Link>
					}
				/>

				<div className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3">
					{highlights.map((h, i) => (
						<motion.div
							key={i}
							initial={{ opacity: 0, y: 20 }}
							whileInView={{ opacity: 1, y: 0 }}
							viewport={{ once: true, margin: "-10% 0px" }}
							transition={{ duration: 0.8, ease: EASING, delay: i * 0.08 }}
							className="bg-paper p-7 sm:p-8"
						>
							<p className="font-mono text-[11px] tracking-[0.18em] text-pass">0{i + 1}</p>
							<p className="display mt-6 text-[clamp(1.75rem,3.2vw,2.5rem)] leading-[1.08]">{h}</p>
						</motion.div>
					))}
				</div>

				<div className="mt-6 flex flex-col gap-2 text-sm text-muted sm:flex-row sm:items-baseline sm:justify-between">
					<p>
						<span className="text-ink">{latest.company}</span> · {latest.period}
					</p>
					{latest.clients && latest.clients.length > 0 && (
						<p>
							<span className="mr-1">{t.experience.clientsLabel}</span>
							{latest.clients.join(", ")}
						</p>
					)}
				</div>
			</div>

			<div className="marquee-mask group/marquee mt-16 overflow-hidden border-y border-line py-6" aria-hidden="true">
				<div className="marquee group-hover/marquee:[animation-play-state:paused]" style={paused ? { animationPlayState: "paused" } : undefined}>
					{[0, 1].map((copy) => (
						<div key={copy} className="flex shrink-0 items-center">
							{roles.map((role) => (
								<span key={role} className="display flex items-center whitespace-nowrap px-8 text-2xl italic text-muted md:text-3xl">
									{role}
									<span className="ml-16 inline-block h-2 w-2 rounded-full border border-line-strong" />
								</span>
							))}
						</div>
					))}
				</div>
			</div>
			<div className="container-width mt-3 flex justify-end">
				<button
					type="button"
					aria-pressed={paused}
					onClick={() => setPaused((p) => !p)}
					className="inline-flex min-h-9 items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-muted hover:text-ink motion-reduce:hidden"
				>
					{paused ? <Play size={12} aria-hidden="true" /> : <Pause size={12} aria-hidden="true" />}
					{paused ? t.home.playMotion : t.home.pauseMotion}
					<span className="sr-only"> {t.home.motionTargetRoles}</span>
				</button>
			</div>
		</section>
	);
});

HomeImpactStats.displayName = "HomeImpactStats";

export default HomeImpactStats;
