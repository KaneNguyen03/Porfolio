import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { memo, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import SEO from "../components/SEO";
import { useBlogPosts } from "../data/blog";
import { useTranslation } from "../i18n/useTranslation";
import { EASING } from "../lib/motion";
import { cn } from "../lib/utils";

const BlogPage = () => {
	const blogPosts = useBlogPosts();
	const { t } = useTranslation();
	const allTags = useMemo(() => [...new Set(blogPosts.flatMap((p) => p.tags))].sort(), [blogPosts]);
	const [activeTag, setActiveTag] = useState<string | null>(null);
	const filtered = activeTag ? blogPosts.filter((p) => p.tags.includes(activeTag)) : blogPosts;

	const tagButton = (active: boolean) =>
		cn(
			"min-h-9 rounded-full border px-3.5 font-mono text-[11px] tracking-wide",
			active ? "border-ink bg-ink text-paper" : "border-line text-muted hover:border-line-strong hover:text-ink",
		);

	return (
		<div className="pb-24 pt-14 sm:pt-20">
			<SEO title={t.seo.pages.blog.title} description={t.seo.pages.blog.description} />

			<div className="container-width">
				<PageHeader eyebrow={t.nav.blog} title={t.home.technicalLabTitle} subtitle={t.home.technicalLabSubtitle} className="mb-10 md:mb-12" />

				<div className="mb-8 flex flex-wrap gap-2">
					<button type="button" onClick={() => setActiveTag(null)} aria-pressed={activeTag === null} className={tagButton(activeTag === null)}>
						{t.common.all}
					</button>
					{allTags.map((tag) => (
						<button
							key={tag}
							type="button"
							onClick={() => setActiveTag(tag === activeTag ? null : tag)}
							aria-pressed={activeTag === tag}
							className={tagButton(activeTag === tag)}
						>
							#{tag}
						</button>
					))}
				</div>

				<ul className="border-t border-line">
					<AnimatePresence mode="popLayout" initial={false}>
						{filtered.map((post, i) => (
							<motion.li
								key={post.slug}
								layout
								initial={{ opacity: 0, y: 16 }}
								animate={{ opacity: 1, y: 0 }}
								exit={{ opacity: 0, transition: { duration: 0.15 } }}
								transition={{ duration: 0.6, ease: EASING, delay: i * 0.04 }}
								className="border-b border-line"
							>
								<Link to={`/blog/${post.slug}`} className="group grid gap-3 py-8 md:grid-cols-12 md:items-baseline md:gap-6">
									<span className="font-mono text-[11px] tracking-wide text-muted md:col-span-2">{post.date}</span>
									<span className="md:col-span-7">
										<span className="display block text-2xl leading-snug text-ink transition-colors duration-300 group-hover:text-accent md:text-3xl">
											{post.title}
										</span>
										<span className="mt-2 block text-[15px] leading-relaxed text-muted">{post.excerpt}</span>
									</span>
									<span className="flex items-center justify-between gap-3 md:col-span-3 md:justify-end">
										<span className="flex flex-wrap gap-1.5">
											{post.tags.map((tag) => (
												<span key={tag} className="chip">
													#{tag}
												</span>
											))}
										</span>
										<ArrowRight size={18} className="shrink-0 text-faint transition-all duration-300 group-hover:translate-x-1 group-hover:text-ink" />
									</span>
								</Link>
							</motion.li>
						))}
					</AnimatePresence>
				</ul>

				{filtered.length === 0 && activeTag && <p className="py-12 text-center text-muted">{t.home.noPostsWithTag(activeTag)}</p>}
			</div>
		</div>
	);
};

export default memo(BlogPage);
