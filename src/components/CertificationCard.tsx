import { ArrowUpRight } from "lucide-react";
import { memo } from "react";
import { useTranslation } from "../i18n/useTranslation";
import { cn } from "../lib/utils";
import type { Certification } from "../types/portfolio";

interface CertificationCardProps {
	cert: Certification;
	className?: string;
}

const CertificationCard = memo(({ cert, className }: CertificationCardProps) => {
	const { t } = useTranslation();
	const featured = Boolean(cert.featured);

	return (
		<a
			href={cert.url}
			target="_blank"
			rel="noopener noreferrer"
			className={cn(
				"group relative flex h-full flex-col rounded-2xl border p-6 transition-[border-color,transform] duration-500 ease-orbit hover:-translate-y-1 sm:p-7",
				featured ? "border-accent-fill/50 bg-paper-2" : "border-line bg-paper-2 hover:border-line-strong",
				className,
			)}
		>
			{featured && (
				<span className="mb-4 inline-flex items-center gap-1.5 self-start rounded-full border border-accent-fill/60 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-accent">
					<span className="h-1.5 w-1.5 rounded-full bg-accent-fill" aria-hidden="true" />
					{t.education.featured}
				</span>
			)}
			<div className="flex items-center gap-3">
				<span
					className={cn(
						"flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-medium",
						featured ? "bg-accent-fill text-on-accent" : "border border-line-strong text-ink",
					)}
					aria-hidden="true"
				>
					{cert.issuerShort}
				</span>
				<span className="min-w-0 flex-1">
					<span className="block text-sm text-ink">{cert.issuer}</span>
					<span className="block font-mono text-[11px] tracking-wide text-muted">
						{t.education.certTypes[cert.type]} · {cert.platform}
					</span>
				</span>
			</div>

			<h3 className={cn("display mt-6 leading-[1.12] text-ink", featured ? "text-[clamp(1.6rem,3vw,2.1rem)]" : "text-xl")}>{cert.name}</h3>
			<p className="mt-3 text-sm leading-relaxed text-muted">{cert.summary}</p>

			<ul className="mt-5 mb-6 flex flex-wrap gap-1.5">
				{cert.skills.map((skill) => (
					<li key={skill} className="chip">
						{skill}
					</li>
				))}
			</ul>

			<div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 text-sm">
				<span className="font-mono text-[11px] tracking-wide text-muted">{cert.date}</span>
				<span className="inline-flex items-center gap-1.5 text-pass">
					<span className="link-underline">{t.education.verify}</span>
					<ArrowUpRight size={14} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
				</span>
			</div>
			<span className="sr-only">({t.common.opensInNewTab})</span>
		</a>
	);
});

CertificationCard.displayName = "CertificationCard";

export default CertificationCard;
