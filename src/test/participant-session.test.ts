import { beforeEach, describe, expect, it, vi } from "vitest";

const cookies = vi.hoisted(() => ({ set: vi.fn(), remove: vi.fn() }));
vi.mock("@tanstack/react-start/server", () => ({
  setCookie: cookies.set,
  deleteCookie: cookies.remove,
  getCookie: vi.fn(),
  setResponseHeader: vi.fn(),
}));

import { clearSession, writeSession } from "@/lib/participant.server";

describe("Embedded participant session", () => {
  beforeEach(() => vi.clearAllMocks());
  it("keeps username sessions available to embedded submissions without exposing them to scripts", () => {
    writeSession("test-session");
    expect(cookies.set).toHaveBeenCalledWith("kiu_participant", "test-session", {
      httpOnly: true, secure: true, sameSite: "none", partitioned: true,
      path: "/", maxAge: 31_536_000,
    });
  });
  it("clears the same partitioned cookie on logout", () => {
    clearSession();
    expect(cookies.remove).toHaveBeenCalledWith("kiu_participant", {
      secure: true, sameSite: "none", partitioned: true, path: "/",
    });
  });
});