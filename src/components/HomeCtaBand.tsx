import { motion } from "framer-motion";
import { ArrowRight, Mail } from "lucide-react";
import { memo } from "react";
import { Link } from "react-router-dom";
import { usePortfolioData } from "../data/portfolio";
import { useTranslation } from "../i18n/useTranslation";
import { EASING } from "../lib/motion";
import MagneticButton from "./MagneticButton";

const HomeCtaBand = memo(() => {
	const { personalInfo } = usePortfolioData();
	const { t } = useTranslation();

	return (
		<section className="pb-24 md:pb-32" aria-labelledby="cta-title">
			<div className="container-width">
				<motion.div
					initial={{ opacity: 0, y: 28 }}
					whileInView={{ opacity: 1, y: 0 }}
					viewport={{ once: true, margin: "-10% 0px" }}
					transition={{ duration: 1, ease: EASING }}
					className="relative overflow-hidden rounded-[28px] bg-ink px-6 py-16 text-paper sm:px-12 md:py-24 [&_:focus-visible]:outline-paper"
				>
					<svg viewBox="0 0 600 600" className="pointer-events-none absolute -right-40 -top-40 hidden h-[560px] w-[560px] opacity-30 md:block md:-right-24" aria-hidden="true">
						<g fill="none" stroke="currentColor" strokeOpacity="0.5">
							<circle cx="300" cy="300" r="120" />
							<circle cx="300" cy="300" r="190" />
							<circle cx="300" cy="300" r="260" strokeDasharray="5 6" />
						</g>
						<g className="orbit-spin">
							<circle cx="420" cy="300" r="7" fill="currentColor" />
							<circle cx="300" cy="110" r="5" fill="currentColor" />
						</g>
						<circle cx="300" cy="300" r="20" fill="var(--accent-fill)" />
					</svg>
					<div className="relative max-w-2xl">
						<p className="font-mono text-[11px] uppercase tracking-[0.18em] text-paper/70">
							<span className="status-dot mr-3 align-middle" aria-hidden="true" />
							{t.home.ctaEyebrow}
						</p>
						<h2 id="cta-title" className="display mt-6 text-[clamp(2.5rem,6vw,4.75rem)] leading-[1]">
							{t.home.ctaTitle}
						</h2>
						<p className="mt-6 max-w-xl text-base leading-relaxed text-paper/75">{t.home.ctaBody}</p>
						<div className="mt-10 flex flex-wrap gap-3">
							<MagneticButton>
								<Link
									to="/contact"
									className="group inline-flex h-12 items-center gap-2 rounded-full bg-paper px-6 text-sm font-medium text-ink hover:bg-accent-fill hover:text-[#121417]"
								>
									{t.home.ctaPrimary}
									<ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
								</Link>
							</MagneticButton>
							<MagneticButton>
								<a
									href={`mailto:${personalInfo.email}`}
									className="inline-flex h-12 items-center gap-2 rounded-full border border-paper/30 px-6 text-sm font-medium text-paper hover:border-paper"
								>
									<Mail size={16} />
									{t.home.ctaSecondary}
								</a>
							</MagneticButton>
						</div>
					</div>
				</motion.div>
			</div>
		</section>
	);
});

HomeCtaBand.displayName = "HomeCtaBand";

export default HomeCtaBand;
