import { describe, expect, it } from "vitest";
import { safeFileName } from "../exportMarkdown";

describe("safeFileName", () => {
  it("appends .md when missing", () => {
    expect(safeFileName("recap")).toBe("recap.md");
  });

  it("keeps an existing .md suffix", () => {
    expect(safeFileName("recap.md")).toBe("recap.md");
  });

  it("strips path separators and forbidden chars", () => {
    expect(safeFileName("../etc/passwd")).toBe("-etc-passwd.md");
    expect(safeFileName('weird:name?yes*.md')).toBe("weird-name-yes-.md");
  });

  it("falls back when input is empty", () => {
    expect(safeFileName("   ")).toBe("devlog-export.md");
  });

  it("caps very long names", () => {
    const long = "a".repeat(500);
    expect(safeFileName(long).length).toBeLessThanOrEqual(203); // 200 + ".md"
  });
});
