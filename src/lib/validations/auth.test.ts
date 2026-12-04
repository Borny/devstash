import { describe, expect, it } from "vitest";
import { z } from "zod";

import { changePasswordSchema, registerSchema, signInSchema } from "@/lib/validations/auth";

function fieldErrors<T>(error: z.ZodError<T>) {
  return z.flattenError(error).fieldErrors;
}

const validRegister = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  password: "password123",
  confirmPassword: "password123",
};

describe("registerSchema", () => {
  it("accepts valid input and normalizes the email", () => {
    const result = registerSchema.safeParse({ ...validRegister, email: "  Ada@Example.COM " });
    expect(result.success).toBe(true);
    expect(result.data?.email).toBe("ada@example.com");
  });

  it("rejects an invalid email", () => {
    const result = registerSchema.safeParse({ ...validRegister, email: "not-an-email" });
    expect(result.success).toBe(false);
    if (!result.success) expect(fieldErrors(result.error).email).toEqual(["Invalid email"]);
  });

  it("rejects passwords shorter than 8 or longer than 72 characters", () => {
    for (const password of ["short", "a".repeat(73)]) {
      const result = registerSchema.safeParse({
        ...validRegister,
        password,
        confirmPassword: password,
      });
      expect(result.success).toBe(false);
    }
  });

  it("rejects mismatched passwords on confirmPassword", () => {
    const result = registerSchema.safeParse({ ...validRegister, confirmPassword: "different1" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(fieldErrors(result.error).confirmPassword).toEqual(["Passwords do not match"]);
    }
  });

  it("rejects a blank name", () => {
    const result = registerSchema.safeParse({ ...validRegister, name: "   " });
    expect(result.success).toBe(false);
  });
});

describe("signInSchema", () => {
  it("requires a password without enforcing the length rules", () => {
    expect(signInSchema.safeParse({ email: "a@b.co", password: "x" }).success).toBe(true);
    expect(signInSchema.safeParse({ email: "a@b.co", password: "" }).success).toBe(false);
  });
});

describe("changePasswordSchema", () => {
  it("requires the new password to match its confirmation", () => {
    const result = changePasswordSchema.safeParse({
      currentPassword: "old-password",
      newPassword: "new-password",
      confirmPassword: "other-password",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(fieldErrors(result.error).confirmPassword).toEqual(["Passwords do not match"]);
    }
  });
});
