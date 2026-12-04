import { beforeEach, describe, expect, it, vi } from "vitest";

import { changePassword, type ChangePasswordState } from "@/actions/profile";

// Server actions are tested with their dependencies mocked: no NextAuth,
// database or Redis calls leave the test.
const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  signOut: vi.fn(),
  findUnique: vi.fn(),
  update: vi.fn(),
  checkRateLimit: vi.fn(),
  verifyPassword: vi.fn(),
  hashPassword: vi.fn(),
}));

vi.mock("@/auth", () => ({ auth: mocks.auth, signOut: mocks.signOut }));

vi.mock("@/lib/prisma", () => ({
  prisma: { user: { findUnique: mocks.findUnique, update: mocks.update } },
}));

vi.mock("@/lib/rate-limit", () => ({
  checkRateLimit: mocks.checkRateLimit,
  tooManyAttemptsMessage: () => "Too many attempts.",
}));

vi.mock("@/lib/password", () => ({
  verifyPassword: mocks.verifyPassword,
  hashPassword: mocks.hashPassword,
}));

const INITIAL_STATE: ChangePasswordState = {};

function form(fields: Record<string, string>) {
  const formData = new FormData();
  for (const [key, value] of Object.entries(fields)) formData.set(key, value);
  return formData;
}

const validForm = () =>
  form({
    currentPassword: "old-password",
    newPassword: "new-password",
    confirmPassword: "new-password",
  });

beforeEach(() => {
  mocks.auth.mockResolvedValue({ user: { id: "user-1" } });
  mocks.checkRateLimit.mockResolvedValue({ success: true, remaining: 4, reset: 0 });
  mocks.findUnique.mockResolvedValue({ password: "stored-hash" });
  mocks.verifyPassword.mockResolvedValue(true);
  mocks.hashPassword.mockResolvedValue("new-hash");
  mocks.update.mockResolvedValue({});
});

describe("changePassword", () => {
  it("rejects a request without a session", async () => {
    mocks.auth.mockResolvedValue(null);

    const result = await changePassword(INITIAL_STATE, validForm());

    expect(result).toEqual({ success: false, error: "You need to sign in again." });
    expect(mocks.update).not.toHaveBeenCalled();
  });

  it("returns field errors for invalid input before touching the database", async () => {
    const result = await changePassword(
      INITIAL_STATE,
      form({ currentPassword: "", newPassword: "short", confirmPassword: "other" }),
    );

    expect(result.success).toBe(false);
    expect(result.fieldErrors?.currentPassword).toBe("Current password is required");
    expect(result.fieldErrors?.newPassword).toBe("Password must be at least 8 characters");
    expect(mocks.findUnique).not.toHaveBeenCalled();
  });

  it("stops when the rate limit is reached", async () => {
    mocks.checkRateLimit.mockResolvedValue({ success: false, remaining: 0, reset: 0 });

    const result = await changePassword(INITIAL_STATE, validForm());

    expect(mocks.checkRateLimit).toHaveBeenCalledWith("changePassword", "user-1");
    expect(result).toEqual({ success: false, error: "Too many attempts." });
    expect(mocks.findUnique).not.toHaveBeenCalled();
  });

  it("refuses accounts without a password", async () => {
    mocks.findUnique.mockResolvedValue({ password: null });

    const result = await changePassword(INITIAL_STATE, validForm());

    expect(result.success).toBe(false);
    expect(result.error).toMatch(/GitHub/);
    expect(mocks.update).not.toHaveBeenCalled();
  });

  it("flags a wrong current password", async () => {
    mocks.verifyPassword.mockResolvedValue(false);

    const result = await changePassword(INITIAL_STATE, validForm());

    expect(result).toEqual({
      success: false,
      fieldErrors: { currentPassword: "Current password is incorrect" },
    });
    expect(mocks.update).not.toHaveBeenCalled();
  });

  it("stores the new hash for the session user", async () => {
    const result = await changePassword(INITIAL_STATE, validForm());

    expect(mocks.verifyPassword).toHaveBeenCalledWith("old-password", "stored-hash");
    expect(mocks.update).toHaveBeenCalledWith({
      where: { id: "user-1" },
      data: { password: "new-hash" },
    });
    expect(result).toEqual({ success: true, data: { message: "Password updated." } });
  });

  it("returns a generic error when the database fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    mocks.update.mockRejectedValue(new Error("connection lost"));

    const result = await changePassword(INITIAL_STATE, validForm());

    expect(result).toEqual({ success: false, error: "Something went wrong. Please try again." });
  });
});
