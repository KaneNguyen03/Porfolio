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
					className="surface relative overflow-hidden px-6 py-16 sm:px-12 md:py-24"
				>
					<div aria-hidden="true" className="dot-grid pointer-events-none absolute inset-0" />
					<div
						aria-hidden="true"
						className="pointer-events-none absolute -right-32 -top-40 h-[480px] w-[480px] rounded-full opacity-25 blur-3xl"
						style={{ background: "radial-gradient(circle, var(--accent-fill), transparent 65%)" }}
					/>
					<div className="relative max-w-2xl">
						<p className="font-mono text-xs uppercase tracking-[0.14em] text-accent">
							<span className="status-dot mr-3 align-middle" aria-hidden="true" />
							{t.home.ctaEyebrow}
						</p>
						<h2 id="cta-title" className="display mt-6 text-[clamp(2.5rem,6vw,4.75rem)] leading-[1]">
							{t.home.ctaTitle}
						</h2>
						<p className="mt-6 max-w-xl text-base leading-relaxed text-muted">{t.home.ctaBody}</p>
						<div className="mt-10 flex flex-wrap gap-3">
							<MagneticButton>
								<Link
									to="/contact"
									className="group inline-flex h-12 items-center gap-2 rounded-full bg-accent-fill px-6 text-sm font-semibold text-on-accent hover:bg-accent-hover"
								>
									{t.home.ctaPrimary}
									<ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
								</Link>
							</MagneticButton>
							<MagneticButton>
								<a
									href={`mailto:${personalInfo.email}`}
									className="inline-flex h-12 items-center gap-2 rounded-full border border-line-strong px-6 text-sm font-medium text-ink hover:border-ink"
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
