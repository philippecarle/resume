import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import Resume from "./Resume";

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
