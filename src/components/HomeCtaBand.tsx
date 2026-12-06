import { ArrowRight, Download, Mail } from "lucide-react";
import { memo } from "react";
import { Link } from "react-router-dom";
import cvFile from "../assets/Kane_Nguyen_CV.pdf";
import { usePortfolioData } from "../data/portfolio";
import { useTranslation } from "../i18n/useTranslation";

const HomeCtaBand = memo(() => {
	const { personalInfo } = usePortfolioData();
	const { t } = useTranslation();

	return (
		<section className="pb-24 md:pb-32" aria-labelledby="cta-title">
			<div className="container-width">
				<div className="grid gap-10 border-t border-line pt-14 md:pt-20 lg:grid-cols-12">
					<div className="lg:col-span-7">
						<p className="eyebrow flex items-center gap-2.5">
							<span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
							{t.home.ctaEyebrow}
						</p>
						<h2 id="cta-title" className="display mt-6 text-[clamp(2.5rem,5.5vw,4.25rem)] leading-[1.02]">
							{t.home.ctaTitle}
						</h2>
					</div>
					<div className="lg:col-span-5 lg:pt-12">
						<p className="text-lg leading-relaxed text-muted">{t.home.ctaBody}</p>
						<div className="mt-8 flex flex-wrap gap-3">
							<Link to="/contact" className="btn-primary group">
								{t.home.ctaPrimary}
								<ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
							</Link>
							<a href={`mailto:${personalInfo.email}`} className="btn-secondary">
								<Mail size={16} aria-hidden="true" />
								{t.home.ctaSecondary}
							</a>
						</div>
						<a href={cvFile} download="Kane_Nguyen_CV.pdf" className="group mt-5 inline-flex min-h-11 items-center gap-2 text-[15px] text-ink">
							<span className="link-underline">{t.heroSection.downloadCv}</span>
							<Download size={15} className="text-faint transition-transform duration-300 group-hover:translate-y-0.5" aria-hidden="true" />
						</a>
					</div>
				</div>
			</div>
		</section>
	);
});

HomeCtaBand.displayName = "HomeCtaBand";

export default HomeCtaBand;
