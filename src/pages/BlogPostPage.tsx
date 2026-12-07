import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { memo, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import MermaidDiagram from "../components/MermaidDiagram";
import SEO from "../components/SEO";
import { useBlogPost } from "../data/blog";
import { useTranslation } from "../i18n/useTranslation";
import { EASING } from "../lib/motion";
import type { ArchitectureComponent } from "../types/blog";

const ComponentDotList = ({ components }: { components: ArchitectureComponent[] }) => (
	<ol className="border-t border-line">
		{components.map((c, i) => (
			<li key={i} className="grid grid-cols-[2.5rem_1fr] gap-3 border-b border-line py-4">
				<span className="font-mono text-[11px] text-faint">{String(i + 1).padStart(2, "0")}</span>
				<span>
					<span className="block text-[15px] font-medium text-ink">{c.name}</span>
					<span className="mt-1 block text-sm leading-relaxed text-muted">{c.description}</span>
				</span>
			</li>
		))}
	</ol>
);

const Section = ({ index, title, children }: { index: string; title: string; children: ReactNode }) => (
	<motion.section
		initial={{ opacity: 0, y: 20 }}
		whileInView={{ opacity: 1, y: 0 }}
		viewport={{ once: true, margin: "-8% 0px" }}
		transition={{ duration: 0.7, ease: EASING }}
		className="grid gap-4 border-t border-line pt-6 md:grid-cols-12 md:gap-8"
	>
		<h2 className="md:col-span-4">
			<span className="block font-mono text-[11px] tracking-[0.16em] text-accent">{index}</span>
			<span className="display mt-2 block text-2xl md:text-3xl">{title}</span>
		</h2>
		<div className="min-w-0 md:col-span-8">{children}</div>
	</motion.section>
);

const NotFoundState = () => {
	const { t } = useTranslation();
	return (
		<div className="flex min-h-[70vh] items-center py-24">
			<SEO title={t.blog.postNotFound} description={t.blog.postNotFoundBody} noIndex />
			<div className="container-width">
				<h1 className="display text-5xl">{t.blog.postNotFound}</h1>
				<p className="mt-4 text-muted">{t.blog.postNotFoundBody}</p>
				<Link to="/blog" className="group mt-8 inline-flex items-center gap-2 text-ink">
					<ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" />
					<span className="link-underline">{t.blog.backToLab}</span>
				</Link>
			</div>
		</div>
	);
};

const BlogPostPage = () => {
	const { slug } = useParams<{ slug: string }>();
	const post = useBlogPost(slug ?? "");
	const { t } = useTranslation();

	if (!post) return <NotFoundState />;

	return (
		<article className="pb-24 pt-14 sm:pt-20">
			<SEO title={post.title} description={post.excerpt} />

			<div className="container-width">
				<Link to="/blog" className="group inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-muted hover:text-ink">
					<ArrowLeft size={14} className="transition-transform group-hover:-translate-x-1" />
					{t.blog.backToLab}
				</Link>

				<header className="mb-16 mt-10 md:mb-20">
					<p className="eyebrow border-t border-line pt-4">
						{post.date}
						<span className="mx-3 text-faint">/</span>
						{post.tags.map((tag) => `#${tag}`).join("  ")}
					</p>
					<motion.h1
						initial={{ opacity: 0, y: 24 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.9, ease: EASING }}
						className="display mt-6 max-w-4xl text-[clamp(2.25rem,6vw,4.5rem)] leading-[1]"
					>
						{post.title}
					</motion.h1>
					<motion.p
						initial={{ opacity: 0, y: 12 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.8, ease: EASING, delay: 0.1 }}
						className="mt-6 max-w-2xl text-lg leading-relaxed text-muted"
					>
						{post.excerpt}
					</motion.p>
				</header>

				<div className="space-y-16">
					<Section index="01" title={t.blog.overview}>
						<p className="text-[17px] leading-relaxed text-ink/90">{post.overview}</p>
					</Section>

					<Section index="02" title={t.blog.architectureOverview}>
						<p className="mb-8 text-[17px] leading-relaxed text-ink/90">{post.architecture.summary}</p>
						{post.architecture.diagram ? (
							<MermaidDiagram
								id={`arch-diagram-${post.slug}`}
								definition={post.architecture.diagram}
								fallback={<ComponentDotList components={post.architecture.components} />}
							/>
						) : (
							<ComponentDotList components={post.architecture.components} />
						)}
					</Section>

					<Section index="03" title={t.blog.implementation}>
						<ol className="border-t border-line">
							{post.implementation.map((step, i) => (
								<li key={i} className="grid grid-cols-[2.5rem_1fr] gap-3 border-b border-line py-4 text-[15px] leading-relaxed text-ink/90">
									<span className="font-mono text-[11px] leading-6 text-faint">{String(i + 1).padStart(2, "0")}</span>
									<span>{step}</span>
								</li>
							))}
						</ol>
					</Section>

					<Section index="04" title={t.blog.results}>
						<ul className="border-t border-line">
							{post.results.map((r, i) => (
								<li key={i} className="grid grid-cols-[1.5rem_1fr] gap-3 border-b border-line py-4 text-[15px] leading-relaxed text-ink/90">
									<span aria-hidden="true" className="mt-2 h-2 w-2 rounded-full bg-pass-fill" />
									<span>{r}</span>
								</li>
							))}
						</ul>
					</Section>
				</div>
			</div>
		</article>
	);
};

export default memo(BlogPostPage);
