import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { MemberAppStatus } from "../app-status";

vi.mock("next/navigation", () => ({ usePathname: () => "/me" }));
afterEach(() => vi.unstubAllGlobals());

it("offers phone installation guidance on the dashboard without a native prompt", () => {
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  render(<MemberAppStatus />);
  fireEvent.click(screen.getByRole("button", { name: "Install to phone" }));
  expect(screen.getByRole("dialog", { name: "Install to phone" })).toBeVisible();
});

it("uses the native prompt when available and removes the action on installation", () => {
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  const prompt = vi.fn().mockResolvedValue(undefined);
  render(<MemberAppStatus />);
  act(() => { window.dispatchEvent(Object.assign(new Event("beforeinstallprompt"), { prompt })); });
  fireEvent.click(screen.getByRole("button", { name: /Install/ }));
  expect(prompt).toHaveBeenCalledOnce();
  act(() => { window.dispatchEvent(new Event("appinstalled")); });
  expect(screen.queryByRole("button", { name: /Install/ })).toBeNull();
});

it("hides installation in standalone mode", () => {
  vi.stubGlobal("matchMedia", () => ({ matches: true }));
  render(<MemberAppStatus />);
  expect(screen.queryByRole("button", { name: /Install/ })).toBeNull();
});

it("keeps the dashboard reminder dismissed after reopening the page", () => {
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  const view = render(<MemberAppStatus />);
  fireEvent.click(screen.getByRole("button", { name: "Dismiss install reminder" }));
  expect(screen.queryByText("Install to phone")).toBeNull();
  view.unmount();
  render(<MemberAppStatus />);
  expect(screen.queryByText("Install to phone")).toBeNull();
  localStorage.removeItem("nimeche-member-install-dismissed");
});
