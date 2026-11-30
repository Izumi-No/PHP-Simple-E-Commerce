import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { LandingPage } from "@/pages/landing";
import { cn } from "@/lib/utils";

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
      },
    },
  });

  return function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>{children}</BrowserRouter>
      </QueryClientProvider>
    );
  };
}

describe("LandingPage", () => {
  it("renders without crashing", async () => {
    const Wrapper = createWrapper();
    render(<LandingPage />, { wrapper: Wrapper });
    await waitFor(() => {
      expect(screen.getByText(/colecionáveis feitos com/i)).toBeInTheDocument();
    });
  });
});

describe("utils", () => {
  it("cn utility combines classes correctly", () => {
    expect(cn("foo", "bar")).toBe("foo bar");
    expect(cn("foo", false && "bar")).toBe("foo");
    expect(cn("foo", { bar: true, baz: false })).toBe("foo bar");
  });
});