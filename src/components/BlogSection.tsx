import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { memo } from "react";
import { Link } from "react-router-dom";
import { useBlogPosts } from "../data/blog";
import { useTranslation } from "../i18n/useTranslation";
import { EASING } from "../lib/motion";
import SectionHeading from "./SectionHeading";

const HOME_POSTS = 3;

const BlogSection = memo(() => {
	const posts = useBlogPosts().slice(0, HOME_POSTS);
	const { t } = useTranslation();

	return (
		<section className="section-padding pt-0" aria-labelledby="writing-title">
			<div className="container-width">
				<SectionHeading
					id="writing-title"
					index="06"
					eyebrow={t.home.writingEyebrow}
					title={t.home.technicalLabTitle}
					subtitle={t.home.technicalLabSubtitle}
					action={
						<Link to="/blog" className="group hidden items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-ink sm:inline-flex">
							<span className="link-underline">{t.home.allPosts}</span>
							<ArrowRight size={13} className="transition-transform duration-300 group-hover:translate-x-0.5" />
						</Link>
					}
				/>
				<ul className="border-t border-line">
					{posts.map((post, i) => (
						<motion.li
							key={post.slug}
							initial={{ opacity: 0, y: 16 }}
							whileInView={{ opacity: 1, y: 0 }}
							viewport={{ once: true, margin: "-10% 0px" }}
							transition={{ duration: 0.7, ease: EASING, delay: i * 0.07 }}
							className="border-b border-line"
						>
							<Link to={`/blog/${post.slug}`} className="group grid gap-3 py-7 md:grid-cols-12 md:items-baseline md:gap-6">
								<span className="font-mono text-[11px] tracking-wide text-muted md:col-span-2">{post.date}</span>
								<span className="md:col-span-7">
									<span className="display block text-2xl leading-snug text-ink transition-colors duration-300 group-hover:text-accent">{post.title}</span>
									<span className="mt-2 block text-sm leading-relaxed text-muted">{post.excerpt}</span>
								</span>
								<span className="flex items-center justify-between gap-3 md:col-span-3 md:justify-end">
									<span className="flex flex-wrap gap-1.5">
										{post.tags.slice(0, 2).map((tag) => (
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
				</ul>
				<Link to="/blog" className="group mt-6 inline-flex items-center gap-2 text-sm text-ink sm:hidden">
					<span className="link-underline">{t.home.allPosts}</span>
					<ArrowRight size={15} className="transition-transform duration-300 group-hover:translate-x-1" />
				</Link>
			</div>
		</section>
	);
});

BlogSection.displayName = "BlogSection";

export default BlogSection;
