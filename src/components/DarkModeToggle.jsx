import { useContext } from "react";
import { DarkModeContext } from "./DarkModeContext";
import { FaArrowRight, FaMoon, FaSun } from "react-icons/fa";

const DarkModeToggle = () => {
  const { darkMode, toggleDarkMode } = useContext(DarkModeContext);

  return (
    <div id="dark-mode">
      <button
        type="button"
        aria-label="Toggle dark mode"
        aria-pressed={darkMode}
        onClick={toggleDarkMode}
      >
        <FaMoon id="dark-mode-moon" />
        <FaArrowRight id="dark-mode-arrow" />
        <FaSun id="dark-mode-sun" />
      </button>
    </div>
  );
};

export default DarkModeToggle;
