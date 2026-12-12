"use client";

import { addToast, Button, Slider, Tab, Tabs } from "@/src/lib/heroui";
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
      addToast({ title: "Select a crop area first", color: "danger" });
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
      addToast({ title: "Could not apply crop", color: "danger" });
    } finally {
      setIsApplying(false);
    }
  }, [imageFile.name, imageFile.type, imageSrc, onApply, outputMimeType, outputSize]);

  return (
    <div className="flex flex-col gap-4">
      <div className="relative h-[60dvh] w-full overflow-hidden rounded-xl bg-black">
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
          size="sm"
          step={0.01}
          minValue={1}
          maxValue={3}
          value={zoom}
          onChange={(v) => handleZoom(v as number)}
          classNames={{
            track: "bg-default",
            filler: "bg-theme-accent",
            thumb: "bg-theme-accent",
          }}
        />
      </div>

      {showAspectTabs && !circle && fixedAspect === undefined ? (
        <Tabs
          selectedKey={aspectKey}
          onSelectionChange={(key) => setAspectKey(key as string)}
          variant="bordered"
          size="sm"
          classNames={{
            tabList: "bg-default border border-border",
            tabContent: "text-muted-foreground group-data-[selected=true]:text-foreground text-xs",
            cursor: "bg-primary",
          }}
        >
          {ASPECT_OPTIONS.map((opt) => (
            <Tab key={opt.key} title={opt.label} />
          ))}
        </Tabs>
      ) : null}

      <div className="flex gap-3 border-t border-divider pt-4">
        <Button
          className="flex-1 bg-primary font-medium text-primary-foreground"
          onPress={() => void handleApply()}
          isLoading={isApplying}
        >
          Apply crop
        </Button>
        <Button variant="bordered" className="border-border text-foreground" onPress={onCancel}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
