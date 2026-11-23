/**
 * VideoJobSpec: the contract between the upload editor and whatever renders the final video.
 * See docs/VIDEO_JOB_SPEC.md.
 */

export interface VideoJobSegment {
  /** Key of the source clip (matches an entry in `clips`). */
  key: string;
  /** Start in seconds inside the source clip. */
  start: number;
  /** End in seconds inside the source clip. */
  end: number;
}

export interface VideoJobSpec {
  /** Source clip keys. The n-th `clips` file of the upload belongs to the n-th key. */
  clips: string[];
  /** Segments in output order. */
  segments: VideoJobSegment[];
  /** Editor segment ids in output order (informational, ignored by the renderer). */
  order: string[];
}

export const MAX_JOB_CLIPS = 3;
export const MAX_JOB_SEGMENTS = 30;
export const MIN_JOB_SEGMENT = 0.1;

export interface ClipProbe {
  key: string;
  duration: number;
  width: number;
  height: number;
  hasAudio: boolean;
}

/** Validates untrusted JSON and returns a clean spec, or an error message. */
export function parseJobSpec(raw: unknown): { ok: true; spec: VideoJobSpec } | { ok: false; error: string } {
  if (!raw || typeof raw !== "object") return { ok: false, error: "editSpec must be an object" };
  const input = raw as Record<string, unknown>;

  if (!Array.isArray(input.clips) || input.clips.length === 0 || input.clips.length > MAX_JOB_CLIPS) {
    return { ok: false, error: `editSpec.clips must contain 1-${MAX_JOB_CLIPS} keys` };
  }
  const clips = input.clips.filter((k): k is string => typeof k === "string");
  if (clips.length !== input.clips.length || new Set(clips).size !== clips.length) {
    return { ok: false, error: "editSpec.clips must be unique strings" };
  }

  if (!Array.isArray(input.segments) || input.segments.length === 0 || input.segments.length > MAX_JOB_SEGMENTS) {
    return { ok: false, error: `editSpec.segments must contain 1-${MAX_JOB_SEGMENTS} entries` };
  }
  const segments: VideoJobSegment[] = [];
  for (const item of input.segments) {
    const seg = item as Partial<VideoJobSegment> | null;
    if (
      !seg ||
      typeof seg.key !== "string" ||
      !clips.includes(seg.key) ||
      typeof seg.start !== "number" ||
      typeof seg.end !== "number" ||
      !Number.isFinite(seg.start) ||
      !Number.isFinite(seg.end) ||
      seg.start < 0 ||
      seg.end - seg.start < MIN_JOB_SEGMENT
    ) {
      return { ok: false, error: "editSpec contains an invalid segment" };
    }
    segments.push({ key: seg.key, start: seg.start, end: seg.end });
  }

  const order = Array.isArray(input.order) ? input.order.filter((o): o is string => typeof o === "string") : [];
  return { ok: true, spec: { clips, segments, order } };
}

const even = (n: number) => Math.max(2, Math.floor(n / 2) * 2);
const num = (n: number) => Number(n.toFixed(3));

export interface EditGraph {
  /** `-i` input order (same as `spec.clips`). */
  inputKeys: string[];
  filterComplex: string;
  videoLabel: string;
  audioLabel: string;
  width: number;
  height: number;
}

/**
 * Builds a single filter_complex that trims every segment, normalizes it to the first clip's
 * size and frame rate, pads missing audio with silence, and concatenates everything.
 * The final scale caps the output at 1920x1080 like the plain encode path.
 */
export function buildEditGraph(spec: VideoJobSpec, probes: ClipProbe[], fps: number): EditGraph {
  const byKey = new Map(probes.map((p) => [p.key, p]));
  const first = byKey.get(spec.segments[0].key) ?? probes[0];
  const width = even(first.width);
  const height = even(first.height);
  const outFps = Math.min(60, Math.max(1, fps || 30));

  const parts: string[] = [];
  spec.segments.forEach((seg, i) => {
    const probe = byKey.get(seg.key);
    if (!probe) throw new Error(`Unknown clip ${seg.key}`);
    const input = spec.clips.indexOf(seg.key);
    const start = Math.min(seg.start, Math.max(0, probe.duration - MIN_JOB_SEGMENT));
    const end = Math.min(seg.end, probe.duration);
    const length = Math.max(MIN_JOB_SEGMENT, end - start);

    parts.push(
      `[${input}:v]trim=start=${num(start)}:end=${num(start + length)},setpts=PTS-STARTPTS,` +
        `scale=${width}:${height}:force_original_aspect_ratio=decrease,` +
        `pad=${width}:${height}:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=${outFps}[v${i}]`
    );

    if (probe.hasAudio) {
      parts.push(
        `[${input}:a]atrim=start=${num(start)}:end=${num(start + length)},asetpts=PTS-STARTPTS,` +
          `aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo[a${i}]`
      );
    } else {
      parts.push(`anullsrc=r=48000:cl=stereo,atrim=duration=${num(length)},asetpts=PTS-STARTPTS[a${i}]`);
    }
  });

  const labels = spec.segments.map((_, i) => `[v${i}][a${i}]`).join("");
  parts.push(`${labels}concat=n=${spec.segments.length}:v=1:a=1[vcat][aout]`);
  parts.push(`[vcat]scale='min(1920,iw)':'min(1080,ih)':force_original_aspect_ratio=decrease[vout]`);

  return {
    inputKeys: spec.clips,
    filterComplex: parts.join(";"),
    videoLabel: "[vout]",
    audioLabel: "[aout]",
    width,
    height,
  };
}
