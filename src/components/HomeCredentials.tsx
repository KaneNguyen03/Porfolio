import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { memo } from "react";
import { Link } from "react-router-dom";
import { usePortfolioData } from "../data/portfolio";
import { useTranslation } from "../i18n/useTranslation";
import { EASING } from "../lib/motion";
import CertificationCard from "./CertificationCard";
import SectionHeading from "./SectionHeading";

const HOME_LIMIT = 4;

const HomeCredentials = memo(() => {
	const { certifications } = usePortfolioData();
	const { t } = useTranslation();
	const featured = certifications.find((c) => c.featured) ?? certifications[0];
	const rest = certifications.filter((c) => c !== featured).slice(0, HOME_LIMIT - 1);

	if (!featured) return null;

	return (
		<section className="section-padding pt-0" aria-labelledby="credentials-title">
			<div className="container-width">
				<SectionHeading
					id="credentials-title"
					index="05"
					eyebrow={t.home.credentialsEyebrow}
					title={t.home.credentialsTitle}
					subtitle={t.home.credentialsSubtitle}
				/>
				<div className="grid gap-8 lg:grid-cols-12">
					<motion.div
						initial={{ opacity: 0, y: 24 }}
						whileInView={{ opacity: 1, y: 0 }}
						viewport={{ once: true, margin: "-10% 0px" }}
						transition={{ duration: 0.9, ease: EASING }}
						className="lg:col-span-6"
					>
						<CertificationCard cert={featured} />
					</motion.div>
					<div className="lg:col-span-6">
						<ul className="border-t border-line">
							{rest.map((cert, i) => (
								<motion.li
									key={cert.url}
									initial={{ opacity: 0, y: 16 }}
									whileInView={{ opacity: 1, y: 0 }}
									viewport={{ once: true, margin: "-10% 0px" }}
									transition={{ duration: 0.7, ease: EASING, delay: i * 0.07 }}
									className="border-b border-line"
								>
									<a
										href={cert.url}
										target="_blank"
										rel="noopener noreferrer"
										className="group grid grid-cols-[1fr_auto] items-start gap-x-4 gap-y-1 py-5"
									>
										<span className="font-mono text-[11px] tracking-wide text-muted">
											{cert.date} · {cert.issuer}
										</span>
										<ArrowUpRight size={16} className="row-span-2 mt-1 text-faint transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-pass" />
										<span className="display text-xl leading-snug text-ink transition-colors group-hover:text-accent">{cert.name}</span>
										<span className="sr-only">
											{t.education.verify} ({t.common.opensInNewTab})
										</span>
									</a>
								</motion.li>
							))}
						</ul>
						<Link to="/education" className="group mt-3 inline-flex min-h-11 items-center gap-2 text-sm text-ink">
							<span className="link-underline">{t.home.viewAllCredentials}</span>
							<ArrowRight size={15} className="transition-transform duration-300 group-hover:translate-x-1" />
						</Link>
					</div>
				</div>
			</div>
		</section>
	);
});

HomeCredentials.displayName = "HomeCredentials";

export default HomeCredentials;
