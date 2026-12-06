import { ArrowUpRight } from "lucide-react";
import { memo } from "react";
import { usePortfolioData } from "../data/portfolio";
import { useTranslation } from "../i18n/useTranslation";
import SectionHeading from "./SectionHeading";

const BUILT_THIS_WAY = ["Moon Rabbit Tea Garden", "Neon Arcade", "Poke Life v2"];

const HomeShipLoop = memo(() => {
	const { t } = useTranslation();
	const { projects } = usePortfolioData();

	const examples = BUILT_THIS_WAY.flatMap((short) => {
		const project = projects.find((p) => p.name.startsWith(short));
		const href = project?.liveDemo || project?.github;
		return project && href ? [{ name: project.name.split(" – ")[0], href }] : [];
	});

	return (
		<section className="section-padding pt-0" aria-labelledby="ship-title">
			<div className="container-width">
				<SectionHeading id="ship-title" eyebrow={t.home.shipEyebrow} title={t.home.shipTitle} subtitle={t.home.shipSubtitle} />
				<ol className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
					{t.home.shipSteps.map((step, i) => (
						<li key={step.title} className="bg-paper p-6 sm:p-7">
							<p className="numeral text-[13px] font-medium text-accent">{String(i + 1).padStart(2, "0")}</p>
							<h3 className="display mt-5 text-[1.75rem] leading-tight">{step.title}</h3>
							<p className="mt-3 text-[15px] leading-relaxed text-muted">{step.body}</p>
						</li>
					))}
				</ol>

				{examples.length > 0 && (
					<div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-2">
						<span className="eyebrow">{t.home.builtWithAgents}</span>
						{examples.map((p) => (
							<a
								key={p.name}
								href={p.href}
								target="_blank"
								rel="noopener noreferrer"
								className="group inline-flex min-h-11 items-center gap-1.5 text-[15px] text-ink"
							>
								<span className="link-underline">{p.name}</span>
								<ArrowUpRight size={14} className="text-faint transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
								<span className="sr-only">({t.common.opensInNewTab})</span>
							</a>
						))}
					</div>
				)}
			</div>
		</section>
	);
});

HomeShipLoop.displayName = "HomeShipLoop";

export default HomeShipLoop;
