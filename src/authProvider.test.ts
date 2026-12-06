import { describe, expect, test } from "vitest";
import authProvider from "./authProvider";

describe("authProvider", () => {
  test("login stores the username", async () => {
    await authProvider.login({ username: "kari", password: "x" });
    expect(localStorage.getItem("username")).toBe("kari");
  });

  test("logout clears the username", async () => {
    localStorage.setItem("username", "kari");
    await authProvider.logout({});
    expect(localStorage.getItem("username")).toBeNull();
  });

  test("checkAuth resolves when logged in", async () => {
    localStorage.setItem("username", "kari");
    await expect(authProvider.checkAuth({})).resolves.toBeUndefined();
  });

  test("checkAuth rejects with { message: false } when logged out", async () => {
    await expect(authProvider.checkAuth({})).rejects.toEqual({ message: false });
  });

  test.each([401, 403])("checkError %i rejects and logs out", async (status) => {
    localStorage.setItem("username", "kari");
    await expect(authProvider.checkError({ status })).rejects.toBeUndefined();
    expect(localStorage.getItem("username")).toBeNull();
  });

  test.each([[{ status: 500 }], [{ status: 404 }], [{}]])(
    "checkError %j resolves and keeps the username",
    async (error) => {
      localStorage.setItem("username", "kari");
      await expect(authProvider.checkError(error)).resolves.toBeUndefined();
      expect(localStorage.getItem("username")).toBe("kari");
    },
  );

  test("getPermissions resolves", async () => {
    await expect(authProvider.getPermissions?.({})).resolves.toBeUndefined();
  });

  test("getIdentity resolves with the username when logged in", async () => {
    localStorage.setItem("username", "kari");
    await expect(authProvider.getIdentity?.()).resolves.toEqual({
      id: "kari",
      fullName: "kari",
    });
  });

  test("getIdentity rejects when logged out", async () => {
    await expect(authProvider.getIdentity?.()).rejects.toBeInstanceOf(Error);
  });
});
