import { ArrowUpRight } from "lucide-react";
import { memo } from "react";
import { Link } from "react-router-dom";
import { usePortfolioData } from "../data/portfolio";
import { useTranslation } from "../i18n/useTranslation";
import { NAV_ITEMS } from "../lib/navigation";

const Footer = () => {
	const { personalInfo } = usePortfolioData();
	const { t } = useTranslation();
	const quickLinks = NAV_ITEMS.filter((navItem) => navItem.path !== "/");

	const contactRows = [
		{ label: t.contact.emailLabel, value: personalInfo.email, href: `mailto:${personalInfo.email}` },
		{ label: t.contact.phoneLabel, value: personalInfo.phone, href: `tel:${personalInfo.phone.replace(/\s+/g, "")}` },
		{ label: t.contact.locationLabel, value: personalInfo.location },
	];

	const socialLinks = [
		{ url: personalInfo.github, label: "GitHub" },
		{ url: personalInfo.linkedin, label: "LinkedIn" },
	];

	return (
		<footer className="border-t border-line">
			<div className="container-width pt-16 pb-10">
				<div className="grid gap-12 md:grid-cols-12">
					<div className="md:col-span-6">
						<h2 className="eyebrow">{t.footer.getInTouch}</h2>
						<dl className="mt-6 space-y-4">
							{contactRows.map((row) => (
								<div key={row.label} className="grid grid-cols-[5.5rem_1fr] items-baseline gap-3">
									<dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-faint">{row.label}</dt>
									<dd className="min-w-0 break-words">
										{row.href ? (
											<a href={row.href} className="link-underline text-ink">
												{row.value}
											</a>
										) : (
											<span className="text-ink">{row.value}</span>
										)}
									</dd>
								</div>
							))}
						</dl>
					</div>

					<nav className="md:col-span-3" aria-label={t.footer.quickLinks}>
						<h2 className="eyebrow">{t.footer.quickLinks}</h2>
						<ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-2.5 md:grid-cols-1">
							{quickLinks.map((navItem) => (
								<li key={navItem.path}>
									<Link to={navItem.path} className="link-underline text-sm text-muted hover:text-ink">
										{t.nav[navItem.key]}
									</Link>
								</li>
							))}
						</ul>
					</nav>

					<div className="md:col-span-3">
						<h2 className="eyebrow">{t.footer.connect}</h2>
						<ul className="mt-6 space-y-2.5">
							{socialLinks.map((social) => (
								<li key={social.label}>
									<a href={social.url} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
										<span className="link-underline">{social.label}</span>
										<ArrowUpRight size={13} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
										<span className="sr-only">({t.common.opensInNewTab})</span>
									</a>
								</li>
							))}
							<li>
								<Link to="/contact" className="group inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
									<span className="link-underline">{t.nav.contact}</span>
									<ArrowUpRight size={13} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
								</Link>
							</li>
						</ul>
					</div>
				</div>

				<svg viewBox="0 0 1000 150" className="mt-20 w-full select-none text-ink/[0.07]" aria-hidden="true" focusable="false">
					<text x="0" y="128" textLength="1000" lengthAdjust="spacingAndGlyphs" fill="currentColor" fontFamily="var(--font-display)" fontSize="168" letterSpacing="-6">
						Kane Nguyen
					</text>
				</svg>

				<div className="mt-8 flex flex-col gap-2 border-t border-line pt-6 font-mono text-[11px] tracking-wide text-faint sm:flex-row sm:items-center sm:justify-between">
					<p>
						&copy; {new Date().getFullYear()} {personalInfo.name}. {t.footer.allRightsReserved}
					</p>
					<p>{t.footer.madeWith} React · three.js · Framer Motion</p>
				</div>
			</div>
		</footer>
	);
};

export default memo(Footer);
