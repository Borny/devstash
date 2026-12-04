import { beforeEach, describe, expect, it, vi } from "vitest";

import { setItemFavorite, setItemPinned } from "@/actions/items";

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  getDemoUserId: vi.fn(),
  updateMany: vi.fn(),
  refresh: vi.fn(),
}));

vi.mock("@/auth", () => ({ auth: mocks.auth }));
vi.mock("@/lib/db/users", () => ({ getDemoUserId: mocks.getDemoUserId }));
vi.mock("@/lib/prisma", () => ({ prisma: { item: { updateMany: mocks.updateMany } } }));
vi.mock("next/cache", () => ({ refresh: mocks.refresh }));

beforeEach(() => {
  mocks.auth.mockResolvedValue({ user: { id: "session-user" } });
  mocks.getDemoUserId.mockResolvedValue("demo-user");
  mocks.updateMany.mockResolvedValue({ count: 1 });
});

describe.each([
  { name: "setItemFavorite", action: setItemFavorite, flag: "isFavorite" },
  { name: "setItemPinned", action: setItemPinned, flag: "isPinned" },
])("$name", ({ action, flag }) => {
  it("rejects a request without a session", async () => {
    mocks.auth.mockResolvedValue(null);

    const result = await action("item-1", true);

    expect(result).toEqual({ success: false, error: "You need to sign in again." });
    expect(mocks.updateMany).not.toHaveBeenCalled();
    expect(mocks.refresh).not.toHaveBeenCalled();
  });

  it("rejects invalid input", async () => {
    const result = await action("", "yes" as unknown as boolean);

    expect(result).toEqual({ success: false, error: "Invalid request." });
    expect(mocks.updateMany).not.toHaveBeenCalled();
  });

  it("sets the flag on an item the user owns and refreshes the page", async () => {
    const result = await action("item-1", true);

    expect(mocks.updateMany).toHaveBeenCalledWith({
      where: { id: "item-1", userId: "demo-user" },
      data: { [flag]: true },
    });
    expect(mocks.refresh).toHaveBeenCalledOnce();
    expect(result).toEqual({ success: true, data: { value: true } });
  });

  it("can clear the flag", async () => {
    await action("item-1", false);

    expect(mocks.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({ data: { [flag]: false } }),
    );
  });

  it("reports items that don't exist or belong to someone else", async () => {
    mocks.updateMany.mockResolvedValue({ count: 0 });

    const result = await action("someone-elses-item", true);

    expect(result).toEqual({ success: false, error: "Item not found." });
    expect(mocks.refresh).not.toHaveBeenCalled();
  });

  it("reports a missing demo user as not found", async () => {
    mocks.getDemoUserId.mockResolvedValue(null);

    const result = await action("item-1", true);

    expect(result).toEqual({ success: false, error: "Item not found." });
    expect(mocks.updateMany).not.toHaveBeenCalled();
  });

  it("returns a generic error when the database fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    mocks.updateMany.mockRejectedValue(new Error("connection lost"));

    const result = await action("item-1", true);

    expect(result).toEqual({ success: false, error: "Something went wrong. Please try again." });
    expect(mocks.refresh).not.toHaveBeenCalled();
  });
});
