import { motion, useScroll, useSpring } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { memo, useRef } from "react";
import { usePortfolioData } from "../data/portfolio";
import { useTranslation } from "../i18n/useTranslation";
import { EASING } from "../lib/motion";
import OrreryGlyph from "./orrery/OrreryGlyph";
import type { OrreryKind } from "./orrery/types";
import SectionHeading from "./SectionHeading";

const STEP_KINDS: OrreryKind[] = ["brief", "builders", "reviewer", "gate"];
const BUILT_THIS_WAY = ["Moon Rabbit Tea Garden", "Neon Arcade", "Poke Life v2"];

const HomeShipLoop = memo(() => {
	const { t } = useTranslation();
	const { projects } = usePortfolioData();
	const listRef = useRef<HTMLOListElement>(null);
	const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 80%", "end 55%"] });
	const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 32, restDelta: 0.001 });

	const examples = BUILT_THIS_WAY.flatMap((short) => {
		const project = projects.find((p) => p.name.startsWith(short));
		const href = project?.liveDemo || project?.github;
		return project && href ? [{ name: project.name.split(" – ")[0], href }] : [];
	});

	return (
		<section className="pt-8 pb-20 md:pt-12 md:pb-28" aria-labelledby="ship-title">
			<div className="container-width">
				<SectionHeading
					id="ship-title"
					index="01"
					eyebrow={t.home.shipEyebrow}
					title={t.home.shipTitle}
					subtitle={t.home.shipSubtitle}
				/>

				<div className="relative">
					<span aria-hidden="true" className="absolute left-[15px] top-2 bottom-2 w-px bg-line lg:hidden" />
					<motion.span
						aria-hidden="true"
						style={{ scaleY: progress }}
						className="absolute left-[15px] top-2 bottom-2 w-px origin-top bg-pass-fill lg:hidden"
					/>
					<span aria-hidden="true" className="absolute left-4 right-4 top-[15px] hidden h-px bg-line lg:block" />
					<motion.span
						aria-hidden="true"
						style={{ scaleX: progress }}
						className="absolute left-4 right-4 top-[15px] hidden h-px origin-left bg-pass-fill lg:block"
					/>
					<ol ref={listRef} className="relative grid gap-10 pl-12 lg:grid-cols-4 lg:gap-8 lg:pl-0 lg:pt-16">
						{t.home.shipSteps.map((step, i) => (
							<motion.li
								key={STEP_KINDS[i]}
								initial={{ opacity: 0, y: 28 }}
								whileInView={{ opacity: 1, y: 0 }}
								viewport={{ once: true, margin: "-10% 0px" }}
								transition={{ duration: 0.8, ease: EASING, delay: i * 0.08 }}
								className="relative"
							>
								<span className="absolute -left-12 top-0 flex h-8 w-8 items-center justify-center rounded-full border border-line bg-paper lg:-top-16 lg:left-0">
									<OrreryGlyph kind={STEP_KINDS[i]} className="h-5 w-5" />
								</span>
								<p className="font-mono text-[11px] tracking-[0.18em] text-faint">0{i + 1}</p>
								<h3 className="display mt-2 text-3xl">{step.title}</h3>
								<p className="mt-3 text-[15px] leading-relaxed text-muted">{step.body}</p>
							</motion.li>
						))}
					</ol>
				</div>

				{examples.length > 0 && (
					<motion.div
						initial={{ opacity: 0 }}
						whileInView={{ opacity: 1 }}
						viewport={{ once: true }}
						transition={{ duration: 0.8, delay: 0.2 }}
						className="mt-16 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-line pt-5"
					>
						<span className="eyebrow">{t.home.builtWithAgents}</span>
						{examples.map((p) => (
							<a
								key={p.name}
								href={p.href}
								target="_blank"
								rel="noopener noreferrer"
								className="group inline-flex items-center gap-1.5 text-sm text-ink"
							>
								<span className="link-underline">{p.name}</span>
								<ArrowUpRight size={14} className="text-accent transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
								<span className="sr-only">({t.common.opensInNewTab})</span>
							</a>
						))}
					</motion.div>
				)}
			</div>
		</section>
	);
});

HomeShipLoop.displayName = "HomeShipLoop";

export default HomeShipLoop;
