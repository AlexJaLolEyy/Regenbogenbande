import { describe, expect, it } from "vitest";
import { buildEditGraph, parseJobSpec, type ClipProbe } from "./job-spec";

const probes: ClipProbe[] = [
  { key: "main", duration: 20, width: 1920, height: 1080, hasAudio: true },
  { key: "clip-2", duration: 10, width: 1280, height: 720, hasAudio: false },
];

describe("parseJobSpec", () => {
  it("accepts a valid spec", () => {
    const res = parseJobSpec({
      clips: ["main"],
      segments: [{ key: "main", start: 1, end: 5 }],
      order: ["a"],
    });
    expect(res.ok).toBe(true);
  });

  it("rejects unknown clip keys and tiny segments", () => {
    expect(parseJobSpec({ clips: ["main"], segments: [{ key: "x", start: 0, end: 5 }] }).ok).toBe(false);
    expect(parseJobSpec({ clips: ["main"], segments: [{ key: "main", start: 1, end: 1.05 }] }).ok).toBe(false);
    expect(parseJobSpec(null).ok).toBe(false);
  });
});

describe("buildEditGraph", () => {
  const spec = {
    clips: ["main", "clip-2"],
    segments: [
      { key: "main", start: 2, end: 6 },
      { key: "clip-2", start: 0, end: 3 },
      { key: "main", start: 10, end: 12 },
    ],
    order: [],
  };

  it("trims each segment and concatenates them", () => {
    const graph = buildEditGraph(spec, probes, 60);
    expect(graph.filterComplex).toContain("[0:v]trim=start=2:end=6");
    expect(graph.filterComplex).toContain("[1:v]trim=start=0:end=3");
    expect(graph.filterComplex).toContain("concat=n=3:v=1:a=1[vcat][aout]");
    expect(graph.width).toBe(1920);
  });

  it("adds silence for clips without audio", () => {
    const graph = buildEditGraph(spec, probes, 30);
    expect(graph.filterComplex).toContain("anullsrc");
    expect(graph.filterComplex).toContain("[0:a]atrim");
    expect(graph.filterComplex).not.toContain("[1:a]");
  });

  it("clamps segments to the clip duration and caps fps at 60", () => {
    const graph = buildEditGraph(
      { clips: ["main"], segments: [{ key: "main", start: 18, end: 99 }], order: [] },
      probes,
      120
    );
    expect(graph.filterComplex).toContain("trim=start=18:end=20");
    expect(graph.filterComplex).toContain("fps=60");
  });
});
