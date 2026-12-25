import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";

import { Footer } from "../Footer";

it("フッターの文字のリンクは、指で押せる高さ (24px) を持つ", () => {
  render(<Footer />);
  const links = screen.getAllByRole("link").filter((link) => link.textContent?.trim());
  expect(links.length).toBeGreaterThan(5);
  for (const link of links) expect(link, link.textContent ?? "").toHaveClass("min-h-6", "items-center");
});
