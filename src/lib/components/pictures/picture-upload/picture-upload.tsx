"use client"
import { FIELD_INPUT, FIELD_TEXTAREA, FIELD_SELECT, PROGRESS_CLASSNAMES, PRIMARY_CTA, SECONDARY_CTA } from "@/src/lib/components/ui/form-kit";
import { CircleArrowUp, Crop, FileImage, HardDrive, Images, Image as ImageIcon, Info, Monitor, X } from "lucide-react";
import { MediaPillRow, type MediaPillItem } from "@/src/lib/components/shared/media-pill-row";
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
  { ssr: false, loading: () => <div className="min-h-[320px] animate-pulse rounded-xl bg-muted" /> }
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
    <PageShell variant="scroll">
      <PageHeader icon={Images} title="Upload picture" subtitle="Add a new photo to the archive" />
      <div className="w-full pb-8 pt-4">

        {/* Image Crop Modal */}
        <Modal
          isOpen={isCropOpen}
          onOpenChange={setIsCropOpen}
          size="3xl"
          backdrop="blur"
          classNames={{
            base: "bg-elevated border border-border",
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

        <div className="flex flex-col xl:flex-row gap-8 xl:items-stretch max-w-400 mx-auto">
          {/* Left Box: Upload & Preview */}
          <motion.div
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="w-full xl:w-[55%] flex flex-col gap-6"
          >
            <div className="flex-1 bg-card/70 backdrop-blur-md border border-border rounded-2xl p-5 md:p-8 shadow-sm relative overflow-hidden group transition-all duration-200 flex flex-col">

              <div className="relative flex-1 bg-muted/50 rounded-2xl overflow-hidden border border-border group/preview flex flex-col min-h-125">
                <AnimatePresence mode="wait">
                  {preview ? (
                    <motion.div
                      key="preview"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="w-full h-full flex flex-col items-center justify-center relative p-4"
                    >
                      <div className="relative w-full h-full flex items-center justify-center">
                        <NextImage
                          src={previewUrl ?? ""}
                          className="max-w-full max-h-125 object-contain shadow-2xl rounded-2xl border border-border"
                          alt="Preview"
                          width={800}
                          height={800}
                        />
                        <button
                          onClick={clearFileState}
                          className="absolute top-4 right-4 w-10 h-10 bg-black/60 hover:bg-danger text-white rounded-full flex items-center justify-center transition z-50 backdrop-blur-md border border-border opacity-0 group-hover/preview:opacity-100"
                        >
                          <X size="1em" />
                        </button>
                      </div>

                      <MediaPillRow items={pillItems} className="mt-5">
                        <Button
                          size="sm"
                          variant="flat"
                          className="h-8 rounded-lg border border-border bg-muted px-3 font-medium text-foreground"
                          startContent={<Crop size={14} />}
                          onPress={() => setIsCropOpen(true)}
                        >
                          Adjust / Crop
                        </Button>
                      </MediaPillRow>                    </motion.div>
                  ) : (
                    <motion.div
                      key="dropzone"
                      className="w-full h-full"
                    >
                      <GlassDropZone
                        onFileSelect={handleFileChange}
                        accept="image/*"
                        title="Upload Picture"
                        subtitle="PNG, JPEG, WebP (Max 20MB)"
                        icon={ImageIcon}
                        className="w-full h-full border-none bg-transparent hover:bg-muted transition-colors"
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className="bg-card/70 backdrop-blur-md border border-border rounded-2xl p-6 flex flex-col justify-center min-h-35">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center shrink-0 border border-border text-muted-foreground">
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
          </motion.div>

          {/* Right Box: Metadata Form */}
          <motion.div
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="w-full xl:w-[45%] flex"
          >
            <div className="flex-1 bg-card/70 backdrop-blur-md border border-border rounded-2xl p-5 md:p-5 md:p-8 lg:p-10 shadow-sm relative group transition-all duration-200 flex flex-col">

              <form
                onSubmit={(e) => e.preventDefault()}
                className="flex flex-1 flex-col gap-8"
              >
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
                {/* Progress & Actions */}
                <div className="space-y-6">
                  {uploadStatus.stage !== 'idle' && (
                    <motion.div
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="space-y-3 p-5 bg-muted rounded-2xl border border-border"
                    >
                      <div className="flex justify-between items-center text-xs font-medium">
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
                      startContent={<CircleArrowUp size="1em" />}
                      onPress={() => handleSubmit(onSubmit)()}
                      isLoading={uploadStatus.stage !== 'idle' && uploadStatus.stage !== 'done' && uploadStatus.stage !== 'error'}
                    >
                      Publish Image
                    </Button>
                    <Button
                      as={Link}
                      href="/pictures"
                      variant="bordered"
                      size="lg"
                      className={SECONDARY_CTA}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      </div>
    </PageShell>
  );
}
