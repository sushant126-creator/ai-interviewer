import { describe, it, expect, vi, afterEach } from "vitest";
import { generateQuestions } from "./ai";

afterEach(() => vi.unstubAllGlobals());

const ok = (content) => ({ ok: true, json: async () => ({ content }) });
const failed = (status, code) => ({
  ok: false,
  status,
  json: async () => ({ error: { code, message: "x" } }),
});

describe("generateQuestions", () => {
  it("returns the questions on success", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(ok('{"questions":["Q1","Q2"]}')));
    const q = await generateQuestions({ skills: "react", companyType: "startup", experience: "1" });
    expect(q).toEqual(["Q1", "Q2"]);
  });

  it("does not retry a 400 error", async () => {
    const fetchMock = vi.fn().mockResolvedValue(failed(400, "BAD_REQUEST"));
    vi.stubGlobal("fetch", fetchMock);
    await expect(
      generateQuestions({ skills: "a", companyType: "b", experience: "c" })
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("reports a network failure", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    await expect(
      generateQuestions({ skills: "a", companyType: "b", experience: "c" })
    ).rejects.toMatchObject({ code: "NETWORK" });
  }, 10000);

  it("rejects unreadable AI output", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(ok("not json")));
    await expect(
      generateQuestions({ skills: "a", companyType: "b", experience: "c" })
    ).rejects.toMatchObject({ code: "BAD_JSON" });
  }, 10000);
});