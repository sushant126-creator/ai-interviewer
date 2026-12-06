import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { MemoryRouter, useLocation } from "react-router-dom";
import Navbar from "./navbar";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

const CurrentPath = () => {
  const location = useLocation();
  return <span data-testid="current-path">{location.pathname}</span>;
};

const renderNavbar = () =>
  render(
    <MemoryRouter initialEntries={["/"]}>
      <Navbar />
      <CurrentPath />
    </MemoryRouter>
  );

describe("Navbar authentication action", () => {
  it("shows Login for visitors without a saved user", () => {
    renderNavbar();

    expect(screen.getByRole("button", { name: "Login" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Logout" })).toBeNull();
  });

  it("shows Login when the saved user is invalid", () => {
    localStorage.setItem("user", "not-json");
    renderNavbar();

    expect(screen.getByRole("button", { name: "Login" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Logout" })).toBeNull();
  });

  it("shows Logout for saved users and clears the session on click", () => {
    localStorage.setItem("user", JSON.stringify({ email: "user@example.com" }));
    renderNavbar();

    fireEvent.click(screen.getByRole("button", { name: "Logout" }));

    expect(localStorage.getItem("user")).toBeNull();
    expect(screen.getByRole("button", { name: "Login" })).toBeTruthy();
    expect(screen.getByTestId("current-path").textContent).toBe("/login");
  });
});
