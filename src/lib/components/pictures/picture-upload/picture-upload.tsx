"use client"
import { FIELD_INPUT, FIELD_TEXTAREA, FIELD_SELECT, PROGRESS_CLASSNAMES, PRIMARY_CTA, SECONDARY_CTA } from "@/src/lib/components/ui/form-kit";
import { CircleArrowUp, Crop, FileImage, HardDrive, Images, Image as ImageIcon, Info, Monitor, X } from "lucide-react";
import { MediaPillPlaceholderRow, MediaPillRow, type MediaPillItem } from "@/src/lib/components/shared/media-pill-row";
import { LAYOUT } from "@/src/lib/motion";
import { UploadMetaFields, useMetaOptions } from "@/src/lib/components/shared/upload-meta-fields";

import { createPicture } from "@/src/app/(content)/pictures/(detail)/upload/actions";
import { UserAvatar } from "@/src/lib/components/ui/user-avatar";
import { getAllCategories, getAllSelectableParticipants } from "@/src/lib/actions/data-fetching";
import { useSession } from "@/src/lib/auth-client";
import { queryKeys } from "@/src/lib/queries/query-keys";
import { formatFileSize } from "@/src/lib/utils/format";
import {
  Button,
  Checkbox,
  Chip,
  DateInput,
  Input,
  Modal,
  ModalBody,
  ModalContent,
  ModalHeader,
  Progress,
  Select,
  SelectItem,
  Textarea
} from "@/src/lib/heroui";
import { fromDate, getLocalTimeZone } from "@internationalized/date";
import { useQueryClient } from "@tanstack/react-query";
import EXIF from 'exif-js';
import { AnimatePresence, motion } from "motion/react";
import dynamic from "next/dynamic";
import NextImage from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Controller, SubmitHandler, useForm } from "react-hook-form";
import type { Category, PictureUploadForm, User } from "../../../types/types";
import { GlassDropZone } from "../../ui/glass-drop-zone";
import { PageHeader } from "../../ui/page-header";
import { PageShell } from "../../ui/page-shell";
const ImageCropper = dynamic(
  () => import("./image-cropper").then((m) => ({ default: m.ImageCropper })),
  { ssr: false, loading: () => <div className="min-h-[320px] animate-pulse rounded-xl bg-default" /> }
);

export default function PictureUpload() {
  const { data: session, isPending: isSessionPending } = useSession();
  const router = useRouter();
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<PictureUploadForm>({
    defaultValues: {
      uploadedAt: new Date(),
      participants: [],
    }
  })

  // Redirect if not authenticated
  useEffect(() => {
    if (!isSessionPending && !session?.user) {
      router.push('/login');
    }
  }, [session, isSessionPending, router]);

  // Auto-populate uploadedBy when session is available
  useEffect(() => {
    if (session?.user) {
      const currentUser: User = {
        id: session.user.id,
        username: session.user.name,
        profilePicture: session.user.image || null,
        status: 'ACTIVE',
      };
      setValue('uploadedBy', currentUser);
    }
  }, [session, setValue]);

  const [preview, setPreview] = useState<File | null>(null);
  const [creationDate, setCreationDate] = useState<Date | null>(null);
  const { participants, categories } = useMetaOptions();
  const [qualityMode, setQualityMode] = useState(false);

  // Progress tracking
  const [uploadStatus, setUploadStatus] = useState<{
    stage: 'idle' | 'compressing' | 'uploading' | 'saving' | 'done' | 'error';
    progress?: number;
    message: string;
  }>({ stage: 'idle', message: '' });

  const [imageMetadata, setImageMetadata] = useState<{
    size?: string;
    resolution?: string;
    format?: string;
  }>({});

  const [isCropOpen, setIsCropOpen] = useState(false);

  useEffect(() => {
    if (creationDate) {
      setValue('createdAt', creationDate);
    }
  }, [creationDate, setValue]);


  const clearFileState = () => {
    setPreview(null);
    setCreationDate(null);
    setImageMetadata({});
    setUploadStatus({ stage: 'idle', message: '' });
  };

  const handleFileChange = (file: File) => {
    if (file) {
      setPreview(file);
      setCreationDate(null);
      setImageMetadata({});
      setUploadStatus({ stage: 'idle', message: '' });

      // Extract basic metadata
      setImageMetadata({
        size: formatFileSize(file.size),
        format: file.type.split('/')[1].toUpperCase(),
      });

      // Extract creation date from EXIF (only for JPEG/JPG)
      if (file.type === "image/jpeg" || file.type === "image/jpg") {
        // @ts-expect-error - EXIF is not typed
        EXIF.getData(file, function () {
          // @ts-expect-error - EXIF is not typed
          const dateStr = EXIF.getTag(this, "DateTimeOriginal");
          if (dateStr) {
            const formattedDate = dateStr.replace(/^(\d{4}):(\d{2}):(\d{2})/, '$1-$2-$3');
            setCreationDate(new Date(formattedDate));
          } else {
            setCreationDate(new Date(file.lastModified))
          }
        });
      } else {
        setCreationDate(new Date(file.lastModified))
      }

      // Get resolution
      const img = new Image();
      img.onload = () => {
        setImageMetadata(prev => ({
          ...prev,
          resolution: `${img.width}x${img.height}`
        }));
      };
      img.src = URL.createObjectURL(file);
      setValue("img", file, { shouldValidate: true });
    }
  };

  const handleCropApply = (croppedFile: File) => {
    setPreview(croppedFile);
    setValue("img", croppedFile, { shouldValidate: true });
    setImageMetadata({
      size: formatFileSize(croppedFile.size),
      format: croppedFile.type.split('/')[1]?.toUpperCase() ?? 'IMAGE',
    });
    const img = new Image();
    img.onload = () => {
      setImageMetadata(prev => ({
        ...prev,
        resolution: `${img.width}x${img.height}`
      }));
    };
    img.src = URL.createObjectURL(croppedFile);
    setIsCropOpen(false);
  };

  const onSubmit: SubmitHandler<PictureUploadForm> = async (data) => {
    if (!preview) return;

    try {
      setUploadStatus({ stage: 'compressing', message: 'Optimizing image...' });

      const formData = new FormData();
      formData.append('image', preview);
      formData.append('title', data.title);
      formData.append('qualityMode', qualityMode.toString());

      const uploadResponse = await fetch('/api/upload-picture', {
        method: 'POST',
        body: formData,
      });

      if (!uploadResponse.ok) {
        setUploadStatus({ stage: 'error', message: 'Image upload failed' });
        return;
      }

      setUploadStatus({ stage: 'uploading', message: 'Uploading to server...', progress: 50 });

      const uploadResult = await uploadResponse.json();
      const imagePath = uploadResult.path;
      const thumbnailPath = uploadResult.thumbnailPath;

      setUploadStatus({ stage: 'saving', message: 'Saving metadata...', progress: 80 });

      const { img: _img, ...metadata } = data;
      const pictureData = {
        ...metadata,
        id: "",
        width: typeof uploadResult.width === "number" ? uploadResult.width : null,
        height: typeof uploadResult.height === "number" ? uploadResult.height : null,
      };

      await createPicture(pictureData, imagePath, thumbnailPath);

      queryClient.invalidateQueries({ queryKey: queryKeys.pictures.all });
      setUploadStatus({ stage: 'done', message: 'Upload complete!', progress: 100 });
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'digest' in error && typeof error.digest === 'string' && error.digest.startsWith('NEXT_REDIRECT')) {
        return;
      }
      setUploadStatus({ stage: 'error', message: 'Error uploading picture' });
    }
  }

  const previewUrl = useMemo(() => (preview ? URL.createObjectURL(preview) : null), [preview]);
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const pillItems: MediaPillItem[] = [
    { key: "res", icon: Monitor, label: imageMetadata.resolution?.replace("x", " × ") || "...", title: "Resolution" },
    { key: "size", icon: HardDrive, label: imageMetadata.size || "...", title: "File size" },
    { key: "format", icon: FileImage, label: imageMetadata.format || "...", title: "Format" },
  ];

  return (
    <PageShell variant="default">
      <PageHeader icon={Images} title="Upload picture" subtitle="Add a new photo to the archive" />

        <Modal
          isOpen={isCropOpen}
          onOpenChange={setIsCropOpen}
          backdrop="blur"
          classNames={{
            base: "bg-elevated border border-border max-w-[min(1000px,94vw)]",
            header: "border-b border-border",
            body: "p-4",
          }}
        >
          <ModalContent>
            {() => (
              <>
                <ModalHeader className="text-foreground">Adjust / Crop Image</ModalHeader>
                <ModalBody>
                  {preview && (
                    <ImageCropper
                      imageFile={preview}
                      onApply={handleCropApply}
                      onCancel={() => setIsCropOpen(false)}
                    />
                  )}
                </ModalBody>
              </>
            )}
          </ModalContent>
        </Modal>

        <div className="grid min-h-0 flex-1 gap-6 xl:grid-cols-[minmax(0,1fr)_400px]">
          <div className="flex min-h-0 flex-col gap-4">
              <div className="relative h-[min(60dvh,640px)] w-full shrink-0 overflow-hidden rounded-2xl border border-border bg-black group/preview">
                <AnimatePresence mode="wait">
                  {preview ? (
                    <motion.div
                      key="preview"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.18 }}
                      className="absolute inset-0"
                    >
                      <NextImage
                        src={previewUrl ?? ""}
                        fill
                        sizes="(min-width: 1280px) 55vw, 100vw"
                        className="scale-110 object-cover opacity-30 blur-2xl"
                        alt=""
                        aria-hidden
                      />
                      <NextImage
                        src={previewUrl ?? ""}
                        fill
                        sizes="(min-width: 1280px) 55vw, 100vw"
                        className="object-contain"
                        alt="Preview"
                      />
                      <button
                        type="button"
                        onClick={clearFileState}
                        className="absolute right-4 top-4 z-50 flex h-10 w-10 items-center justify-center rounded-full border border-border bg-black/60 text-white opacity-0 transition-opacity duration-150 group-hover/preview:opacity-100 hover:bg-danger"
                      >
                        <X size={16} />
                      </button>
                    </motion.div>
                  ) : (
                    <motion.div key="dropzone" className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      <GlassDropZone
                        onFileSelect={handleFileChange}
                        accept="image/*"
                        title="Upload Picture"
                        subtitle="PNG, JPEG, WebP (Max 20MB)"
                        icon={ImageIcon}
                        className="h-full min-h-0 rounded-2xl border-none bg-default/40"
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <motion.div layout transition={LAYOUT} className="min-h-8">
                <AnimatePresence mode="wait">
                  {preview ? (
                    <motion.div key="pills" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
                      <MediaPillRow items={pillItems}>
                        <Button
                          size="sm"
                          variant="flat"
                          className="h-8 rounded-lg border border-border bg-default px-3 font-medium text-foreground"
                          startContent={<Crop size={14} />}
                          onPress={() => setIsCropOpen(true)}
                        >
                          Adjust / Crop
                        </Button>
                      </MediaPillRow>
                    </motion.div>
                  ) : (
                    <motion.div key="ghost" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
                      <MediaPillPlaceholderRow />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>

            <div className="rounded-2xl border border-border bg-card p-4">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-default flex items-center justify-center shrink-0 border border-border text-muted-foreground">
                  <Info size="1em" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-foreground">Image Processing</h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Images are automatically optimized and converted to modern formats like WebP or high-quality JPEG to ensure fast loading times without quality loss.
                  </p>
                </div>
              </div>

              <div className="pt-2 pl-14">
                <Checkbox
                  isSelected={qualityMode}
                  onValueChange={setQualityMode}
                  size="sm"
                  classNames={{ label: "text-muted-foreground text-xs font-bold", wrapper: "after:bg-primary" }}
                >
                  Enable High Quality Mode (Maximum Detail / Q95)
                </Checkbox>
              </div>
            </div>
          </div>

          <div className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-border bg-card">
              <form onSubmit={(e) => e.preventDefault()} className="flex min-h-0 flex-1 flex-col">
                <div className="min-h-0 flex-1 overflow-y-auto p-5 md:p-6 custom-scrollbar">
                  <UploadMetaFields
                    control={control}
                    errors={errors}
                    session={session}
                    isSessionPending={isSessionPending}
                    categories={categories}
                    participants={participants}
                    titlePlaceholder="Name this picture"
                    descriptionPlaceholder="Tell the story behind this image..."
                    participantsPlaceholder="Who is in this picture?"
                    dateVerb="Taken"
                    dateSource="from EXIF"
                    autoDate={creationDate}
                  />
                </div>
                <div className="shrink-0 space-y-4 border-t border-divider p-4 md:p-5">
                  {uploadStatus.stage !== "idle" && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3 rounded-2xl border border-border bg-default p-4">
                      <div className="flex items-center justify-between text-xs font-medium">
                        <span className="text-foreground">{uploadStatus.message}</span>
                        {uploadStatus.progress !== undefined && (
                          <span className="text-foreground">{uploadStatus.progress}%</span>
                        )}
                      </div>
                      <Progress
                        aria-label="Upload progress"
                        value={uploadStatus.progress}
                        isIndeterminate={uploadStatus.progress === undefined}
                        classNames={PROGRESS_CLASSNAMES}
                      />
                    </motion.div>
                  )}
                  <div className="flex gap-4">
                    <Button
                      size="lg"
                      className={PRIMARY_CTA}
                      startContent={<CircleArrowUp size={16} />}
                      onPress={() => handleSubmit(onSubmit)()}
                      isLoading={
                        uploadStatus.stage !== "idle" &&
                        uploadStatus.stage !== "done" &&
                        uploadStatus.stage !== "error"
                      }
                    >
                      Publish Image
                    </Button>
                    <Button as={Link} href="/pictures" variant="bordered" size="lg" className={SECONDARY_CTA}>
                      Cancel
                    </Button>
                  </div>
                </div>
              </form>
          </div>
        </div>
    </PageShell>
  );
}
