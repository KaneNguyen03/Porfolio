import { ArrowLeft } from "lucide-react";
import { memo } from "react";
import { Link } from "react-router-dom";
import OrreryGlyph from "../components/orrery/OrreryGlyph";
import SEO from "../components/SEO";
import { useTranslation } from "../i18n/useTranslation";

const NotFoundPage = () => {
	const { t } = useTranslation();
	return (
		<div className="flex min-h-[70vh] items-center py-24">
			<SEO title={t.notFound.title} description={t.notFound.body} noIndex />
			<div className="container-width">
				<p className="eyebrow flex items-center gap-3 border-t border-line pt-4">
					<OrreryGlyph kind="gate" className="h-4 w-4" />
					404
				</p>
				<h1 className="display mt-6 text-[clamp(3rem,9vw,6rem)] leading-[0.95]">{t.notFound.title}</h1>
				<p className="mt-5 max-w-xl text-lg text-muted">{t.notFound.body}</p>
				<Link
					to="/"
					className="group mt-10 inline-flex h-12 items-center gap-2 rounded-full bg-ink px-6 text-sm font-medium text-paper hover:bg-accent-fill hover:text-[#121417]"
				>
					<ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" />
					{t.blog.backToHome}
				</Link>
			</div>
		</div>
	);
};

export default memo(NotFoundPage);
