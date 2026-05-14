import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

const DARK_MODE_STORAGE_KEY = "dark-mode";
const DARK_MODE_ON = "on";
const DARK_MODE_OFF = "off";
const DARK_MODE_MEDIA_QUERY = "(prefers-color-scheme: dark)";

const getStoredDarkMode = () => {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const value = window.localStorage.getItem(DARK_MODE_STORAGE_KEY);

    if (value === DARK_MODE_ON) {
      return true;
    }

    if (value === DARK_MODE_OFF) {
      return false;
    }
  } catch {
    return null;
  }

  return null;
};

const setStoredDarkMode = (darkMode) => {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(
      DARK_MODE_STORAGE_KEY,
      darkMode ? DARK_MODE_ON : DARK_MODE_OFF,
    );
  } catch {
    // Ignore storage failures; the in-memory preference still works.
  }
};

const getSystemDarkMode = () => {
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return false;
  }

  return window.matchMedia(DARK_MODE_MEDIA_QUERY).matches;
};

const getInitialDarkMode = () => getStoredDarkMode() ?? getSystemDarkMode();

const DarkModeContext = createContext({
  darkMode: false,
  toggleDarkMode: () => {},
});

function DarkModeProvider({ children }) {
  const [darkMode, setDarkMode] = useState(getInitialDarkMode);

  useEffect(() => {
    if (typeof document === "undefined") {
      return;
    }

    if (darkMode) {
      document.body.setAttribute("data-bs-theme", "dark");
      return;
    }

    document.body.removeAttribute("data-bs-theme");
  }, [darkMode]);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return undefined;
    }

    const mediaQuery = window.matchMedia(DARK_MODE_MEDIA_QUERY);

    const handleSystemThemeChange = (e) => {
      if (getStoredDarkMode() === null) {
        setDarkMode(e.matches);
      }
    };

    mediaQuery.addEventListener("change", handleSystemThemeChange);

    return () => {
      mediaQuery.removeEventListener("change", handleSystemThemeChange);
    };
  }, []);

  const toggleDarkMode = useCallback(() => {
    setDarkMode((currentDarkMode) => {
      const nextDarkMode = !currentDarkMode;
      setStoredDarkMode(nextDarkMode);
      return nextDarkMode;
    });
  }, []);

  const value = useMemo(
    () => ({ darkMode, toggleDarkMode }),
    [darkMode, toggleDarkMode],
  );

  return (
    <DarkModeContext.Provider value={value}>
      {children}
    </DarkModeContext.Provider>
  );
}

export { DarkModeContext, DarkModeProvider };
