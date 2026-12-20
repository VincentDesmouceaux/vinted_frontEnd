import { describe, it, expect } from "vitest";
import { validateImage } from "./validateImage";

describe("Image upload security", () => {
  it.each([
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
  ])("accepts supported format %s", (type) => {
    expect(validateImage({ type, size: 1024 })).toBeNull();
  });

  it.each([
    "image/svg+xml",
    "text/html",
    "application/javascript",
    "application/octet-stream",
    "",
  ])("rejects unsupported format %s", (type) => {
    expect(validateImage({ type, size: 1024 })).not.toBeNull();
  });

  it("rejects oversized files", () => {
    expect(validateImage({
      type: "image/png",
      size: 10 * 1024 * 1024 + 1,
    })).not.toBeNull();
  });

  it("rejects empty files", () => {
    expect(validateImage({
      type: "image/png",
      size: 0,
    })).not.toBeNull();
  });

  it("rejects missing files", () => {
    expect(validateImage(null)).not.toBeNull();
  });
});
