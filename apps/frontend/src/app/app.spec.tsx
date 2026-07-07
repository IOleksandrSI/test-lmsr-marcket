import { render, screen } from "@testing-library/react";

import { App } from "./app";

describe("App", () => {
  it("renders the bootstrap shell", () => {
    render(<App />);

    expect(screen.getByRole("heading", { name: "LMSR Market" })).toBeInTheDocument();
  });
});
