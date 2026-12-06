import { ArrowRight, ArrowUpRight } from "lucide-react";
import { memo } from "react";
import { Link } from "react-router-dom";
import { usePortfolioData } from "../data/portfolio";
import { useTranslation } from "../i18n/useTranslation";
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
					eyebrow={t.home.credentialsEyebrow}
					title={t.home.credentialsTitle}
					subtitle={t.home.credentialsSubtitle}
				/>
				<div className="grid gap-8 lg:grid-cols-12">
					<div
						className="lg:col-span-6"
					>
						<CertificationCard cert={featured} />
					</div>
					<div className="lg:col-span-6">
						<ul className="border-t border-line">
							{rest.map((cert) => (
								<li
									key={cert.url}
									className="border-b border-line"
								>
									<a
										href={cert.url}
										target="_blank"
										rel="noopener noreferrer"
										className="group grid grid-cols-[1fr_auto] items-start gap-x-4 gap-y-1 py-5"
									>
										<span className="text-[12px] tracking-[0.02em] text-muted">
											{cert.date} · {cert.issuer}
										</span>
										<ArrowUpRight size={16} className="row-span-2 mt-1 text-faint transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
										<span className="display text-xl leading-snug text-ink transition-colors group-hover:text-accent">{cert.name}</span>
										<span className="sr-only">
											{t.education.verify} ({t.common.opensInNewTab})
										</span>
									</a>
								</li>
							))}
						</ul>
						<Link to="/education" className="group mt-6 inline-flex items-center gap-2 text-sm text-ink">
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
