import { motion } from "framer-motion";
import { memo } from "react";
import { useTranslation } from "../i18n/useTranslation";
import { EASING } from "../lib/motion";
import SectionHeading from "./SectionHeading";

const CLUSTERS = [
	{ key: "frontend", layer: "interface", technologies: ["React.js", "Next.js", "TypeScript", "Tailwind CSS", "Framer Motion"] },
	{ key: "backend", layer: "api", technologies: ["Node.js", "NestJS", "Fastify", "Express", "ASP.NET Core", "REST", "gRPC"] },
	{ key: "infrastructure", layer: "cloud", technologies: ["AWS", "EC2", "RDS", "SQS", "S3", "Lambda", "Docker", "RabbitMQ", "Redis"] },
	{ key: "architecture", layer: "data", technologies: ["CQRS", "Saga Pattern", "Clean Architecture", "SOLID", "DDD"] },
] as const;

const TechStack = memo(() => {
	const { t } = useTranslation();

	return (
		<section className="section-padding pt-0" aria-labelledby="stack-title">
			<div className="container-width">
				<SectionHeading id="stack-title" index="04" eyebrow={t.home.stackEyebrow} title={t.home.techStackTitle} subtitle={t.home.techStackSubtitle} />
				<div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
					{CLUSTERS.map((cluster, i) => (
						<motion.div
							key={cluster.key}
							initial={{ opacity: 0, y: 20 }}
							whileInView={{ opacity: 1, y: 0 }}
							viewport={{ once: true, margin: "-10% 0px" }}
							transition={{ duration: 0.8, ease: EASING, delay: i * 0.06 }}
							className="group"
						>
							<h3 className="flex items-center justify-between border-b border-line pb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
								<span className="flex items-center gap-2.5">
									<span aria-hidden="true" className="h-2 w-2 rounded-sm" style={{ background: `var(--layer-${cluster.layer})` }} />
									{t.home.techStackClusters[cluster.key]}
								</span>
								<span className="text-faint">{String(cluster.technologies.length).padStart(2, "0")}</span>
							</h3>
							<ul className="mt-4 space-y-1.5">
								{cluster.technologies.map((tech) => (
									<li key={tech} className="display text-xl leading-snug text-ink/80 transition-colors duration-300 hover:text-accent group-hover:text-ink">
										{tech}
									</li>
								))}
							</ul>
						</motion.div>
					))}
				</div>
			</div>
		</section>
	);
});

TechStack.displayName = "TechStack";

export default TechStack;
