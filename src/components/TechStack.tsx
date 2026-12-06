import { memo } from "react";
import { useTranslation } from "../i18n/useTranslation";
import SectionHeading from "./SectionHeading";

const CLUSTERS = [
	{ key: "frontend", technologies: ["React.js", "Next.js", "TypeScript", "Tailwind CSS", "Framer Motion"] },
	{ key: "backend", technologies: ["Node.js", "NestJS", "Fastify", "Express", "ASP.NET Core", "REST", "gRPC"] },
	{ key: "infrastructure", technologies: ["AWS", "EC2", "RDS", "SQS", "S3", "Lambda", "Docker", "RabbitMQ", "Redis"] },
	{ key: "architecture", technologies: ["CQRS", "Saga Pattern", "Clean Architecture", "SOLID", "DDD"] },
] as const;

const TechStack = memo(() => {
	const { t } = useTranslation();

	return (
		<section className="section-padding pt-0" aria-labelledby="stack-title">
			<div className="container-width">
				<SectionHeading id="stack-title" eyebrow={t.home.stackEyebrow} title={t.home.techStackTitle} subtitle={t.home.techStackSubtitle} />
				<div className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
					{CLUSTERS.map((cluster) => (
						<div key={cluster.key}>
							<h3 className="flex items-center justify-between border-b border-line pb-3 eyebrow">
								{t.home.techStackClusters[cluster.key]}
								<span className="numeral text-faint">{cluster.technologies.length}</span>
							</h3>
							<ul className="mt-4 space-y-2">
								{cluster.technologies.map((tech) => (
									<li key={tech} className="text-[17px] leading-snug text-ink">
										{tech}
									</li>
								))}
							</ul>
						</div>
					))}
				</div>
			</div>
		</section>
	);
});

TechStack.displayName = "TechStack";

export default TechStack;
