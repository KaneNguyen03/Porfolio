import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useLayoutEffect,
    useMemo,
    useState,
} from "react";

type Theme = "light" | "dark";

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

let localStorageAvailable: boolean | null = null;

const canUseLocalStorage = (): boolean => {
  if (typeof window === "undefined") return false;
  if (localStorageAvailable !== null) return localStorageAvailable;

  try {
    const testKey = "__portfolio_theme_test__";
    window.localStorage.setItem(testKey, "1");
    window.localStorage.removeItem(testKey);
    localStorageAvailable = true;
  } catch {
    localStorageAvailable = false;
  }

  return localStorageAvailable;
};

const readStoredTheme = (): Theme | null => {
  if (!canUseLocalStorage()) return null;
  try {
    const savedTheme = window.localStorage.getItem("theme");
    if (savedTheme === "light" || savedTheme === "dark") return savedTheme;
    return null;
  } catch {
    localStorageAvailable = false;
    return null;
  }
};

const writeStoredTheme = (theme: Theme) => {
  if (!canUseLocalStorage()) return;
  try {
    window.localStorage.setItem("theme", theme);
  } catch {
    localStorageAvailable = false;
  }
};

const DARK_QUERY = "(prefers-color-scheme: dark)";

const systemTheme = (): Theme => (window.matchMedia(DARK_QUERY).matches ? "dark" : "light");

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [theme, setTheme] = useState<Theme>(() =>
    typeof window === "undefined" ? "dark" : (readStoredTheme() ?? systemTheme()),
  );

  useEffect(() => {
    const query = window.matchMedia(DARK_QUERY);
    const followSystem = () => {
      if (!readStoredTheme()) setTheme(systemTheme());
    };
    query.addEventListener("change", followSystem);
    return () => query.removeEventListener("change", followSystem);
  }, []);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(theme);
    if (theme === "dark") {
      root.style.colorScheme = "dark";
    } else {
      root.style.colorScheme = "light";
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    const next = theme === "light" ? "dark" : "light";
    writeStoredTheme(next);
    setTheme(next);
  }, [theme]);

  const value = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme]);

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};
