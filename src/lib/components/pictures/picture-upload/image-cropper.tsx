"use client";

import { toast } from "@heroui/react";
import { SegmentedControl } from "@/src/lib/components/ui/segmented-control";
import { Button, Slider } from "@heroui/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { CircleStencil, Cropper, type CropperRef } from "react-advanced-cropper";
import "react-advanced-cropper/dist/style.css";
import { getCroppedImg } from "./get-cropped-img";

interface ImageCropperProps {
  imageFile: File;
  onApply: (croppedFile: File) => void;
  onCancel: () => void;
  shape?: "rect" | "circle";
  fixedAspect?: number;
  outputSize?: { width: number; height: number };
  outputMimeType?: string;
  showAspectTabs?: boolean;
}

const ASPECT_OPTIONS = [
  { key: "free", label: "Free", value: undefined },
  { key: "1:1", label: "1:1", value: 1 },
  { key: "16:9", label: "16:9", value: 16 / 9 },
  { key: "4:3", label: "4:3", value: 4 / 3 },
] as const;

export function ImageCropper({
  imageFile,
  onApply,
  onCancel,
  shape = "rect",
  fixedAspect,
  outputSize,
  outputMimeType,
  showAspectTabs = true,
}: ImageCropperProps) {
  const cropperRef = useRef<CropperRef>(null);
  const [imageSrc, setImageSrc] = useState<string | null>(null);

  useEffect(() => {
    const url = URL.createObjectURL(imageFile);
    // Object URLs must live in an effect so StrictMode dev does not revoke them early.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- blob URL lifecycle
    setImageSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  const [zoom, setZoom] = useState(1);
  const [aspectKey, setAspectKey] = useState<string>(fixedAspect === 1 ? "1:1" : "free");
  const [isApplying, setIsApplying] = useState(false);

  const aspect = fixedAspect ?? ASPECT_OPTIONS.find((o) => o.key === aspectKey)?.value;
  const circle = shape === "circle";

  // The cropper only zooms relatively, so the slider applies the ratio to its previous value.
  const handleZoom = useCallback(
    (next: number) => {
      if (next <= 0 || next === zoom) return;
      cropperRef.current?.zoomImage(next / zoom);
      setZoom(next);
    },
    [zoom]
  );

  const handleApply = useCallback(async () => {
    const coordinates = cropperRef.current?.getCoordinates();
    if (!coordinates) {
      toast("Select a crop area first", { variant: "danger" });
      return;
    }
    if (!imageSrc) return;
    setIsApplying(true);
    try {
      const croppedFile = await getCroppedImg(
        imageSrc,
        {
          x: Math.round(coordinates.left),
          y: Math.round(coordinates.top),
          width: Math.round(coordinates.width),
          height: Math.round(coordinates.height),
        },
        imageFile.name,
        outputMimeType ?? (imageFile.type || "image/jpeg"),
        outputSize
      );
      onApply(croppedFile);
    } catch {
      toast("Could not apply crop", { variant: "danger" });
    } finally {
      setIsApplying(false);
    }
  }, [imageFile.name, imageFile.type, imageSrc, onApply, outputMimeType, outputSize]);

  return (
    <div className="flex flex-col gap-4">
      <div className="relative h-[clamp(220px,44dvh,560px)] w-full overflow-hidden rounded-lg bg-black">
        {imageSrc ? (
          <Cropper
            ref={cropperRef}
            src={imageSrc}
            className="h-full w-full"
            stencilComponent={circle ? CircleStencil : undefined}
            stencilProps={{
              aspectRatio: aspect,
              movable: true,
              resizable: !circle,
              handlers: !circle,
              lines: !circle,
            }}
          />
        ) : null}
      </div>

      <div className="space-y-2">
        <label className="text-xs font-medium text-muted-foreground">Zoom</label>
        <Slider
          aria-label="Zoom"
          step={0.01}
          minValue={1}
          maxValue={3}
          value={zoom}
          onChange={(v) => handleZoom(v as number)}
        >
          <Slider.Track>
            <Slider.Fill className="bg-theme-accent" />
            <Slider.Thumb className="bg-theme-accent" />
          </Slider.Track>
        </Slider>
      </div>

      {showAspectTabs && !circle && fixedAspect === undefined ? (
        <SegmentedControl
          aria-label="Aspect ratio"
          value={aspectKey}
          onChange={setAspectKey}
          items={ASPECT_OPTIONS.map((opt) => ({ key: opt.key, label: opt.label }))}
        />
      ) : null}

      <div className="flex gap-3 border-t border-divider pt-4">
        <Button
          className="flex-1 bg-primary font-medium text-primary-foreground"
          onPress={() => void handleApply()}
          isPending={isApplying}
        >
          Apply crop
        </Button>
        <Button variant="outline" className="border-border text-foreground" onPress={onCancel}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
