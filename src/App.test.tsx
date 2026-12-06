import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http } from "msw";
import { beforeEach, describe, expect, test, vi } from "vitest";
import App from "./App";
import authProvider from "./authProvider";
import { API_URL, CORS_HEADERS } from "./test/fakeApi";
import { server } from "./test/server";

describe("App", () => {
  beforeEach(() => {
    // The stub provider settles every call instantly. In jsdom that makes
    // react-admin's unauthenticated redirect re-render in a loop (an urgent
    // update storm starves the router transition; see useLogout in ra-core).
    // A real provider is async, so give each call one macrotask of latency.
    for (const method of ["checkAuth", "logout", "getPermissions", "login"] as const) {
      const real = authProvider[method] as (params: unknown) => Promise<unknown>;
      vi.spyOn(authProvider, method).mockImplementation(
        (params: unknown) =>
          new Promise((resolve) => setTimeout(resolve, 0)).then(() => real(params)),
      );
    }
  });

  test("shows the login page when not authenticated", async () => {
    render(<App />);
    expect(
      await screen.findByRole("button", { name: /sign in/i }),
    ).toBeInTheDocument();
  });

  test("shows the dashboard when logged in", async () => {
    localStorage.setItem("username", "kari");
    render(<App />);
    expect(await screen.findByText("Welcome to the administration")).toBeInTheDocument();
  });

  test("logging in through the form shows the dashboard", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(await screen.findByLabelText(/username/i), "kari");
    await user.type(screen.getByLabelText("Password *"), "secret");
    await user.click(screen.getByRole("button", { name: /sign in/i }));
    expect(await screen.findByText("Welcome to the administration")).toBeInTheDocument();
    expect(localStorage.getItem("username")).toBe("kari");
  });

  test("a 401 from the API sends the user back to the login page", async () => {
    localStorage.setItem("username", "kari");
    window.location.hash = "#/posts";
    server.use(
      http.get(`${API_URL}/posts`, () =>
        new Response("{}", { status: 401, headers: CORS_HEADERS }),
      ),
    );
    render(<App />);
    expect(await screen.findByRole("button", { name: /sign in/i })).toBeInTheDocument();
    expect(localStorage.getItem("username")).toBeNull();
  });

  test("the user menu asks the authProvider for the identity", async () => {
    // react-admin's default UserMenu shows no name, so assert the call itself
    const getIdentity = vi.spyOn(authProvider, "getIdentity");
    localStorage.setItem("username", "kari");
    render(<App />);
    await screen.findByText("Welcome to the administration");
    await vi.waitFor(() => expect(getIdentity).toHaveBeenCalled());
    await expect(getIdentity.mock.results[0]?.value).resolves.toEqual({
      id: "kari",
      fullName: "kari",
    });
  });

  test("Profile -> Logout returns to the login page", async () => {
    const user = userEvent.setup();
    localStorage.setItem("username", "kari");
    render(<App />);
    await screen.findByText("Welcome to the administration");
    await user.click(await screen.findByRole("button", { name: "Profile" }));
    await user.click(await screen.findByRole("menuitem", { name: /logout/i }));
    expect(await screen.findByRole("button", { name: /sign in/i })).toBeInTheDocument();
    expect(localStorage.getItem("username")).toBeNull();
  });
});
