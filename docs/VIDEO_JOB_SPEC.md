# VideoJobSpec

The contract between the upload editor and the code that renders the final video. Today the renderer is
`src/app/api/compress/route.ts`; a separate backend can replace it as long as it honors this spec.
The type, validation and ffmpeg graph builder live in `src/lib/video/job-spec.ts`.

## Request (`POST /api/compress`, multipart/form-data)

| Field         | Type        | Notes                                                                              |
| ------------- | ----------- | ---------------------------------------------------------------------------------- |
| `title`       | string      | Used for the output file name.                                                     |
| `qualityMode` | `"true"`    | Optional. CRF 20 instead of the 24 / 26 ladder.                                    |
| `video`       | File        | Plain upload without edits. Not sent when `editSpec` is present.                   |
| `clips`       | File (many) | Edited upload: one entry per clip, in the same order as `editSpec.clips`.          |
| `editSpec`    | JSON string | A `VideoJobSpec`, see below.                                                       |

## VideoJobSpec

```ts
interface VideoJobSpec {
  clips: string[];                                    // clip keys; n-th key belongs to the n-th `clips` file
  segments: { key: string; start: number; end: number }[]; // output order, seconds inside the source clip
  order: string[];                                    // editor segment ids, informational only
}
```

Limits: 1-3 clips, 1-30 segments, each segment at least 0.1 s, `start >= 0`, `key` must exist in `clips`.
Invalid specs are rejected with `400`.

## Renderer behavior

1. Every clip is probed with `ffprobe` (duration, size, fps, audio presence).
2. One `filter_complex` is built:
   - per segment: `trim` + `setpts`, scaled and padded to the **first segment's clip size**, `setsar=1`, `fps` set to
     the first clip's rate (capped at 60);
   - per segment audio: `atrim` + `aresample`, or `anullsrc` silence of the same length when the clip has no audio;
   - `concat` over all segments, then a final cap to 1920x1080.
3. The graph feeds the **same libx264 / aac encode** as plain uploads (CRF ladder), so editing adds no extra pass.
   Output is always mp4.
4. A result that is bigger than the input is **not** replaced by the original for edited uploads, because the
   original does not contain the edit.

Response (unchanged): `{ path, thumbnailPath, original, result, attempts, qualityMode }`.

## Client behavior

- With an edit, the main preview plays the edit virtually (`SegmentPreviewPlayer`); no client-side rendering happens.
- Upload uses `XMLHttpRequest` so the UI can show real upload progress, followed by an indeterminate "Processing" state.
