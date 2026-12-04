import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  createItem,
  deleteItem,
  setItemFavorite,
  setItemPinned,
  updateItem,
} from "@/actions/items";
import type { ItemDetail } from "@/types/items";

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  getDemoUserId: vi.fn(),
  updateMany: vi.fn(),
  deleteMany: vi.fn(),
  refresh: vi.fn(),
  updateItemRecord: vi.fn(),
  createItemRecord: vi.fn(),
}));

vi.mock("@/auth", () => ({ auth: mocks.auth }));
vi.mock("@/lib/db/users", () => ({ getDemoUserId: mocks.getDemoUserId }));
vi.mock("@/lib/prisma", () => ({ prisma: { item: { updateMany: mocks.updateMany, deleteMany: mocks.deleteMany } } }));
vi.mock("next/cache", () => ({ refresh: mocks.refresh }));
vi.mock("@/lib/db/items", () => ({
  updateItem: mocks.updateItemRecord,
  createItem: mocks.createItemRecord,
}));

beforeEach(() => {
  mocks.auth.mockResolvedValue({ user: { id: "session-user" } });
  mocks.getDemoUserId.mockResolvedValue("demo-user");
  mocks.updateMany.mockResolvedValue({ count: 1 });
  mocks.deleteMany.mockResolvedValue({ count: 1 });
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

const UPDATED_ITEM: ItemDetail = {
  id: "item-1",
  title: "New title",
  description: null,
  contentType: "text",
  content: "console.log(1)",
  language: "typescript",
  url: null,
  isFavorite: false,
  isPinned: false,
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-04T00:00:00.000Z",
  type: { name: "snippet", slug: "snippet", icon: "Code", color: "#3b82f6" },
  collection: null,
  tags: ["react"],
};

describe("updateItem", () => {
  beforeEach(() => {
    mocks.updateItemRecord.mockResolvedValue(UPDATED_ITEM);
  });

  it("rejects a request without a session", async () => {
    mocks.auth.mockResolvedValue(null);

    const result = await updateItem("item-1", { title: "New title" });

    expect(result).toEqual({ success: false, error: "You need to sign in again." });
    expect(mocks.updateItemRecord).not.toHaveBeenCalled();
  });

  it("returns field errors without touching the database", async () => {
    const result = await updateItem("item-1", { title: "  ", url: "javascript:alert(1)" });

    expect(result.success).toBe(false);
    expect(result.error).toBe("Title is required");
    expect(result.fieldErrors).toEqual({
      title: "Title is required",
      url: "Enter a valid http(s) URL",
    });
    expect(mocks.updateItemRecord).not.toHaveBeenCalled();
  });

  it("rejects an empty item id", async () => {
    const result = await updateItem("", { title: "New title" });

    expect(result).toEqual({ success: false, error: "Invalid request." });
  });

  it("saves the parsed data for the demo user and returns the updated item", async () => {
    const result = await updateItem("item-1", {
      title: " New title ",
      description: "",
      content: "console.log(1)",
      language: "typescript",
      tags: ["react", "React", " hooks "],
    });

    expect(mocks.updateItemRecord).toHaveBeenCalledWith("demo-user", "item-1", {
      title: "New title",
      description: null,
      content: "console.log(1)",
      language: "typescript",
      url: null,
      tags: ["react", "hooks"],
    });
    expect(mocks.refresh).toHaveBeenCalledOnce();
    expect(result).toEqual({ success: true, data: UPDATED_ITEM });
  });

  it("reports items that don't exist or belong to someone else", async () => {
    mocks.updateItemRecord.mockResolvedValue(null);

    const result = await updateItem("someone-elses-item", { title: "New title" });

    expect(result).toEqual({ success: false, error: "Item not found." });
    expect(mocks.refresh).not.toHaveBeenCalled();
  });

  it("returns a generic error when the database fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    mocks.updateItemRecord.mockRejectedValue(new Error("connection lost"));

    const result = await updateItem("item-1", { title: "New title" });

    expect(result).toEqual({ success: false, error: "Something went wrong. Please try again." });
    expect(mocks.refresh).not.toHaveBeenCalled();
  });
});

describe("deleteItem", () => {
  it("rejects a request without a session", async () => {
    mocks.auth.mockResolvedValue(null);

    const result = await deleteItem("item-1");

    expect(result).toEqual({ success: false, error: "You need to sign in again." });
    expect(mocks.deleteMany).not.toHaveBeenCalled();
    expect(mocks.refresh).not.toHaveBeenCalled();
  });

  it("rejects an invalid id", async () => {
    const result = await deleteItem("");

    expect(result).toEqual({ success: false, error: "Invalid request." });
    expect(mocks.deleteMany).not.toHaveBeenCalled();
  });

  it("deletes an item the user owns and refreshes the page", async () => {
    const result = await deleteItem("item-1");

    expect(mocks.deleteMany).toHaveBeenCalledWith({
      where: { id: "item-1", userId: "demo-user" },
    });
    expect(mocks.refresh).toHaveBeenCalledOnce();
    expect(result).toEqual({ success: true, data: { id: "item-1" } });
  });

  it("reports items that don't exist or belong to someone else", async () => {
    mocks.deleteMany.mockResolvedValue({ count: 0 });

    const result = await deleteItem("someone-elses-item");

    expect(result).toEqual({ success: false, error: "Item not found." });
    expect(mocks.refresh).not.toHaveBeenCalled();
  });

  it("reports a missing demo user as not found", async () => {
    mocks.getDemoUserId.mockResolvedValue(null);

    const result = await deleteItem("item-1");

    expect(result).toEqual({ success: false, error: "Item not found." });
    expect(mocks.deleteMany).not.toHaveBeenCalled();
  });

  it("returns a generic error when the database fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    mocks.deleteMany.mockRejectedValue(new Error("connection lost"));

    const result = await deleteItem("item-1");

    expect(result).toEqual({
      success: false,
      error: "Something went wrong. Please try again.",
    });
    expect(mocks.refresh).not.toHaveBeenCalled();
  });
});

describe("createItem", () => {
  beforeEach(() => {
    mocks.createItemRecord.mockResolvedValue(UPDATED_ITEM);
  });

  it("rejects a request without a session", async () => {
    mocks.auth.mockResolvedValue(null);

    const result = await createItem({ type: "snippet", title: "Hook" });

    expect(result).toEqual({ success: false, error: "You need to sign in again." });
    expect(mocks.createItemRecord).not.toHaveBeenCalled();
  });

  it("returns field errors without touching the database", async () => {
    const result = await createItem({ type: "link", title: "Docs", url: "" });

    expect(result).toEqual({
      success: false,
      error: "URL is required",
      fieldErrors: { url: "URL is required" },
    });
    expect(mocks.createItemRecord).not.toHaveBeenCalled();
  });

  it("rejects types that can't be created", async () => {
    const result = await createItem({
      type: "file" as "snippet",
      title: "Upload",
    });

    expect(result.success).toBe(false);
    expect(result.fieldErrors?.type).toBe("Choose an item type");
    expect(mocks.createItemRecord).not.toHaveBeenCalled();
  });

  it("creates the item for the demo user, refreshes and returns it", async () => {
    const result = await createItem({
      type: "snippet",
      title: " Hook ",
      content: "useEffect(() => {})",
      language: "typescript",
      tags: ["react", "React"],
    });

    expect(mocks.createItemRecord).toHaveBeenCalledWith("demo-user", {
      type: "snippet",
      title: "Hook",
      description: null,
      content: "useEffect(() => {})",
      language: "typescript",
      url: null,
      tags: ["react"],
    });
    expect(mocks.refresh).toHaveBeenCalledOnce();
    expect(result).toEqual({ success: true, data: UPDATED_ITEM });
  });

  it("reports a missing type or demo user without refreshing", async () => {
    mocks.createItemRecord.mockResolvedValue(null);

    const result = await createItem({ type: "note", title: "Note" });

    expect(result).toEqual({ success: false, error: "Couldn't create the item." });
    expect(mocks.refresh).not.toHaveBeenCalled();
  });

  it("returns a generic error when the database fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    mocks.createItemRecord.mockRejectedValue(new Error("connection lost"));

    const result = await createItem({ type: "note", title: "Note" });

    expect(result).toEqual({
      success: false,
      error: "Something went wrong. Please try again.",
    });
    expect(mocks.refresh).not.toHaveBeenCalled();
  });
});
