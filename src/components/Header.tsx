import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { Menu, Moon, Sun } from "lucide-react";
import { memo, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import logoImage from "../assets/logo.webp";
import { useLanguage } from "../contexts/LanguageContext";
import { useTheme } from "../contexts/ThemeContext";
import { useTranslation } from "../i18n/useTranslation";
import { NAV_ITEMS } from "../lib/navigation";
import { cn } from "../lib/utils";
import { Sheet, SheetContent, SheetTrigger } from "./ui/sheet";

const iconButton =
	"inline-flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-ink/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";

const ThemeToggle = memo(() => {
	const { theme, toggleTheme } = useTheme();
	const { t } = useTranslation();
	return (
		<button
			type="button"
			onClick={toggleTheme}
			className={iconButton}
			aria-label={theme === "light" ? t.common.switchToDark : t.common.switchToLight}
		>
			{theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
		</button>
	);
});

const LanguageToggle = memo(() => {
	const { language, setLanguage } = useLanguage();
	return (
		<div className="flex items-center rounded-full border border-line p-0.5" role="group" aria-label="Language">
			{(["en", "vi"] as const).map((lang) => (
				<button
					key={lang}
					type="button"
					onClick={() => setLanguage(lang)}
					aria-pressed={language === lang}
					className={cn(
						"relative min-h-8 rounded-full px-2.5 font-mono text-[11px] font-medium tracking-wider",
						language === lang ? "text-paper" : "text-muted hover:text-ink",
					)}
				>
					{language === lang && (
						<motion.span layoutId="lang-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
					)}
					<span className="relative">{lang.toUpperCase()}</span>
				</button>
			))}
		</div>
	);
});

const MobileNav = memo(() => {
	const [isMenuOpen, setIsMenuOpen] = useState(false);
	const { t } = useTranslation();

	return (
		<div className="lg:hidden">
			<Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
				<SheetTrigger asChild>
					<button type="button" className={iconButton} aria-label={t.common.openMenu}>
						<Menu size={20} />
					</button>
				</SheetTrigger>
				<SheetContent side="right" className="p-6" closeLabel={t.common.close} label={t.common.menu}>
					<nav className="mt-14 flex flex-col">
						{NAV_ITEMS.map((item, i) => (
							<NavLink
								key={item.path}
								to={item.path}
								onClick={() => setIsMenuOpen(false)}
								className={({ isActive }) =>
									cn(
										"flex items-baseline gap-4 border-b border-line py-4",
										isActive ? "text-ink" : "text-muted hover:text-ink",
									)
								}
							>
								<span aria-hidden="true" className="font-mono text-[11px] text-faint">0{i}</span>
								<span className="display text-3xl">{t.nav[item.key]}</span>
							</NavLink>
						))}
					</nav>
				</SheetContent>
			</Sheet>
		</div>
	);
});

const DesktopNav = memo(() => {
	const { t } = useTranslation();
	return (
		<nav className="hidden items-center lg:flex">
			{NAV_ITEMS.map((item) => (
				<NavLink
					key={item.path}
					to={item.path}
					className={({ isActive }) =>
						cn("relative whitespace-nowrap px-3 py-2 text-sm xl:px-3.5", isActive ? "text-ink" : "text-muted hover:text-ink")
					}
				>
					{({ isActive }) => (
						<>
							{t.nav[item.key]}
							{isActive && (
								<motion.span
									layoutId="nav-dot"
									className="absolute bottom-0 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-accent-fill"
									transition={{ type: "spring", stiffness: 380, damping: 30 }}
								/>
							)}
						</>
					)}
				</NavLink>
			))}
		</nav>
	);
});

const Header = () => {
	const { scrollY } = useScroll();
	const [scrolled, setScrolled] = useState(false);
	useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 8));

	return (
		<header
			className={cn(
				"sticky top-0 z-50 w-full border-b transition-[background-color,border-color] duration-500",
				scrolled ? "border-line bg-paper/80 backdrop-blur-md" : "border-transparent bg-transparent",
			)}
		>
			<div className="container-width flex h-16 items-center justify-between gap-3">
				<Link to="/" className="flex shrink-0 items-center" aria-label="Kane Nguyen — Home">
					<img src={logoImage} alt="" className="h-7 w-auto max-w-none dark:invert" width={590} height={181} />
				</Link>
				<DesktopNav />
				<div className="flex items-center gap-1.5">
					<LanguageToggle />
					<ThemeToggle />
					<MobileNav />
				</div>
			</div>
		</header>
	);
};

export default memo(Header);
