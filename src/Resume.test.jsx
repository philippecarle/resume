import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import Resume from "./Resume";
import Skills from "./components/Skills";

afterEach(() => {
  cleanup();
  localStorage.clear();
  document.body.removeAttribute("data-bs-theme");
});

test("The basics data are displayed", () => {
  render(<Resume />);
  expect(screen.getByText("Philippe CARLE")).toBeInTheDocument();
  expect(screen.getByText("c@rlephilip.pe")).toBeInTheDocument();
});

test("A missing profile picture leaves the résumé summary visible", () => {
  render(<Resume />);
  const photo = screen.getByRole("img", { name: /Philippe CARLE/ });
  fireEvent.error(photo);

  expect(photo).not.toBeInTheDocument();
  expect(screen.getByText(/three Platform teams/)).toBeVisible();
});

test("Skills follow the chosen order regardless of keyword count", () => {
  render(
    <Skills
      skills={[
        { name: "Architecture", keywords: ["API design"] },
        { name: "Languages", keywords: ["PHP", "Go", "Python"] },
      ]}
    />,
  );

  expect(screen.getAllByRole("term").map((term) => term.textContent)).toEqual([
    "Architecture",
    "Languages",
  ]);
  expect(screen.getByText("PHP, Go, Python")).toBeVisible();
});

test("GLAMF leadership is visible online and excluded from print", () => {
  render(<Resume />);
  const leadership = screen.getByRole("heading", {
    name: /Volunteer Leadership.*GLAMF/,
  });
  const christmas = screen.getByRole("heading", {
    name: /Christmas Eve Volunteer/,
  });

  expect(leadership).toBeVisible();
  expect(leadership.closest(".d-print-none")).not.toBeNull();
  expect(christmas.closest(".d-print-none")).toBeNull();
});

test("All Section titles are rendered", () => {
  render(<Resume />);
  const headings = screen.getAllByRole("heading", { level: 2 });

  expect(headings.map((heading) => heading.textContent)).toEqual([
    "Experience",
    "Skills",
    "Certifications",
    "Speaking",
    "Volunteering",
    "Interests",
    "Education",
    "References",
  ]);
});

test("The dark mode toggle is accessible", () => {
  render(<Resume />);
  const toggle = screen.getByRole("button", { name: "Toggle dark mode" });

  expect(toggle).toHaveAttribute("aria-pressed", "false");

  fireEvent.click(toggle);

  expect(toggle).toHaveAttribute("aria-pressed", "true");
  expect(document.body).toHaveAttribute("data-bs-theme", "dark");
});
