import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { lazy, memo, Suspense, useEffect } from "react";
import { Route, BrowserRouter as Router, Routes, useLocation, useNavigationType } from "react-router-dom";
import ErrorBoundary from "./components/ErrorBoundary";
import Footer from "./components/Footer";
import Header from "./components/Header";
import { LanguageProvider } from "./contexts/LanguageContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import { EASING } from "./lib/motion";
import HomePage from "./pages/HomePage";

const routeModules = {
	about: () => import("./pages/AboutPage"),
	projects: () => import("./pages/ProjectsPage"),
	experience: () => import("./pages/ExperiencePage"),
	education: () => import("./pages/EducationPage"),
	blog: () => import("./pages/BlogPage"),
	blogPost: () => import("./pages/BlogPostPage"),
	contact: () => import("./pages/ContactPage"),
	notFound: () => import("./pages/NotFoundPage"),
};

const AboutPage = lazy(routeModules.about);
const ProjectsPage = lazy(routeModules.projects);
const ExperiencePage = lazy(routeModules.experience);
const EducationPage = lazy(routeModules.education);
const BlogPage = lazy(routeModules.blog);
const BlogPostPage = lazy(routeModules.blogPost);
const ContactPage = lazy(routeModules.contact);
const NotFoundPage = lazy(routeModules.notFound);

function usePrefetchRoutes() {
	useEffect(() => {
		const prefetch = () => {
			for (const load of Object.values(routeModules)) load().catch(() => undefined);
		};
		if (typeof window.requestIdleCallback === "function") {
			const id = window.requestIdleCallback(prefetch, { timeout: 6000 });
			return () => window.cancelIdleCallback(id);
		}
		const id = window.setTimeout(prefetch, 3000);
		return () => window.clearTimeout(id);
	}, []);
}

function App() {
	return (
		<ErrorBoundary>
			<ThemeProvider>
				<LanguageProvider>
					<Router>
						<AppLayout />
					</Router>
				</LanguageProvider>
			</ThemeProvider>
		</ErrorBoundary>
	);
}

const AnimatedRoutes = memo(() => {
	const location = useLocation();
	const navType = useNavigationType();
	const reduceMotion = useReducedMotion();

	const handleExitComplete = () => {
		if (navType !== "POP") window.scrollTo({ top: 0, behavior: "instant" });
		document.getElementById("main")?.focus({ preventScroll: true });
	};

	return (
		<AnimatePresence mode="wait" initial={false} onExitComplete={handleExitComplete}>
			<motion.div
				key={location.pathname}
				initial={{ opacity: 0, y: 24 }}
				animate={{ opacity: 1, y: 0 }}
				exit={{ opacity: 0, y: -12 }}
				transition={reduceMotion ? { duration: 0 } : { duration: 0.45, ease: EASING }}
				className="flex-1"
			>
				{!reduceMotion && (
					<motion.span
						aria-hidden="true"
						initial={{ scaleX: 0, opacity: 1 }}
						animate={{ scaleX: 1, opacity: 0 }}
						transition={{ scaleX: { duration: 0.6, ease: EASING }, opacity: { duration: 0.4, delay: 0.45 } }}
						className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-px origin-left bg-accent-fill"
					/>
				)}
				<Suspense fallback={<div className="min-h-[70vh]" />}>
					<Routes location={location}>
						<Route path="/" element={<HomePage />} />
						<Route path="/about" element={<AboutPage />} />
						<Route path="/projects" element={<ProjectsPage />} />
						<Route path="/experience" element={<ExperiencePage />} />
						<Route path="/education" element={<EducationPage />} />
						<Route path="/blog" element={<BlogPage />} />
						<Route path="/blog/:slug" element={<BlogPostPage />} />
						<Route path="/contact" element={<ContactPage />} />
						<Route path="*" element={<NotFoundPage />} />
					</Routes>
				</Suspense>
			</motion.div>
		</AnimatePresence>
	);
});

const AppLayout = memo(() => {
	usePrefetchRoutes();
	return (
		<div className="flex min-h-screen flex-col">
			<a
				href="#main"
				className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-paper"
			>
				Skip to content
			</a>
			<Header />
			<main id="main" tabIndex={-1} className="flex flex-1 flex-col outline-none">
				<AnimatedRoutes />
			</main>
			<Footer />
			<div className="grain" aria-hidden="true" />
		</div>
	);
});

export default App;
