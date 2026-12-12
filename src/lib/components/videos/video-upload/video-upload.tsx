"use client"
import { FIELD_INPUT, FIELD_TEXTAREA, FIELD_SELECT, PROGRESS_CLASSNAMES, PRIMARY_CTA, SECONDARY_CTA } from "@/src/lib/components/ui/form-kit";
import { Clapperboard, Clock, CloudUpload, Film, HardDrive, Info, Link as LinkIcon, Monitor, Scissors, X } from "lucide-react";
import { MediaPillPlaceholderRow, MediaPillRow, type MediaPillItem } from "@/src/lib/components/shared/media-pill-row";
import { LAYOUT } from "@/src/lib/motion";
import { UploadMetaFields, useMetaOptions } from "@/src/lib/components/shared/upload-meta-fields";

import { createVideo } from "@/src/app/(content)/videos/(detail)/upload/actions";
import { UserAvatar } from "@/src/lib/components/ui/user-avatar";
import { getAllCategories, getAllSelectableParticipants } from "@/src/lib/actions/data-fetching";
import { scrapeMedalClip } from "@/src/lib/actions/medal-upload";
import { useSession } from "@/src/lib/auth-client";
import { queryKeys } from "@/src/lib/queries/query-keys";
import { Category, User, VideoUploadForm } from "@/src/lib/types/types";
import { formatDuration, formatFileSize } from "@/src/lib/utils/format";
import {
  Button,
  Checkbox,
  Chip,
  DateInput,
  Input,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  Progress,
  Select,
  SelectItem,
  Tab,
  Tabs,
  Textarea
} from "@/src/lib/heroui";
import { fromDate, getLocalTimeZone } from "@internationalized/date";
import { useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import { createFile } from 'mp4box';
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Controller, SubmitHandler, useForm } from "react-hook-form";
import { GlassDropZone } from "../../ui/glass-drop-zone";
import { PageHeader } from "../../ui/page-header";
import { PageShell } from "../../ui/page-shell";
import type { EditorSegment, VideoClip, VideoEditorResult, VideoJobSpec } from "./video-editor/types";
import { ImportProgress } from "./import-progress";
import { SegmentPreviewPlayer } from "./video-editor/segment-preview-player";

const VideoEditor = dynamic(
  () => import("./video-editor/video-editor").then((m) => ({ default: m.VideoEditor })),
  { ssr: false, loading: () => <div className="min-h-[240px] animate-pulse rounded-xl bg-default" /> }
);
import { postFormWithProgress } from "@/src/lib/utils/upload-xhr";

export default function VideoUpload() {
  const { data: session, isPending: isSessionPending } = useSession();
  const router = useRouter();
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    reset,
    control,
    formState: { errors },
  } = useForm<VideoUploadForm>({
    defaultValues: {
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

  // Mode State
  const [uploadMode, setUploadMode] = useState<"file" | "link">("file");
  const [linkUrl, setLinkUrl] = useState("");
  const [isScraping, setIsScraping] = useState(false);
  const [importStep, setImportStep] = useState(0);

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


  // Metadata for preview (applies to both file and link)
  const [videoMetadata, setVideoMetadata] = useState<{
    duration?: number;
    size?: string;
    resolution?: string;
    videoUrl?: string; // For link preview
    thumbnailUrl?: string; // For link preview
  }>({});

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editorClips, setEditorClips] = useState<VideoClip[]>([]);
  const [editorSegments, setEditorSegments] = useState<EditorSegment[]>([]);
  const [editSpec, setEditSpec] = useState<VideoJobSpec | null>(null);

  const previewUrl = useMemo(() => (preview ? URL.createObjectURL(preview) : null), [preview]);
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    if (creationDate) {
      setValue('createdAt', creationDate);
    }
  }, [creationDate, setValue]);


  const clearFileState = () => {
    setPreview(null);
    setCreationDate(null);
    setVideoMetadata({});
    setUploadStatus({ stage: 'idle', message: '' });
    setEditorClips([]);
    setEditorSegments([]);
    setEditSpec(null);
  };

  const seedEditorFromFile = (file: File, duration: number) => {
    const url = URL.createObjectURL(file);
    const clip: VideoClip = {
      key: "main",
      file,
      url,
      duration,
      name: file.name,
    };
    const segment: EditorSegment = {
      id: crypto.randomUUID(),
      clipKey: "main",
      start: 0,
      end: duration,
    };
    setEditorClips([clip]);
    setEditorSegments([segment]);
    setEditSpec(null);
  };

  const getCreationDate = (file: File) => {
    if (file) {
      const fileReader = new FileReader();
      fileReader.readAsArrayBuffer(file);
      fileReader.addEventListener("load", () => {
        const buffer = fileReader.result as ArrayBuffer;
        const mp4boxBuffer = buffer as ArrayBuffer & { fileStart: number };
        mp4boxBuffer.fileStart = 0;
        const mp4boxFile = createFile();
        mp4boxFile.onError = console.error;
        mp4boxFile.onReady = function (info) {
          const defaultDate = new Date(1904, 0, 1);
          const isDefaultDate = info.created.getTime() === defaultDate.getTime();
          const isInvalidDate = isNaN(info.created.getTime());
          const isTooOld = info.created.getFullYear() < 1990;
          if (isDefaultDate || isInvalidDate || isTooOld) {
            setCreationDate(new Date(file.lastModified));
          } else {
            setCreationDate(info.created);
          }
        };
        mp4boxFile.appendBuffer(mp4boxBuffer);
        mp4boxFile.flush();
      })
    }
  }

  const handleFileChange = (file: File) => {
    if (file) {
      setPreview(file);
      setCreationDate(null);
      setVideoMetadata({});
      setUploadStatus({ stage: 'idle', message: '' });
      getCreationDate(file);
      const video = document.createElement('video');
      video.preload = 'metadata';
      video.onloadedmetadata = () => {
        setVideoMetadata({
          duration: video.duration,
          size: formatFileSize(file.size),
          resolution: `${video.videoWidth}x${video.videoHeight}`
        });
        seedEditorFromFile(file, video.duration);
      };
      video.src = URL.createObjectURL(file);
      setValue("video", file, { shouldValidate: true });
    }
  };

  // Error Modal State
  const [errorModalOpen, setErrorModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleImportLink = async () => {
    if (!linkUrl) return;
    setIsScraping(true);
    setImportStep(0);

    try {
      const result = await scrapeMedalClip(linkUrl);
      setImportStep(1);
      if (result.success && result.data) {
        const { title, description, image, videoUrl, datePublished, fileSize, duration, width, height } = result.data;

        if (!videoUrl) {
          setErrorMessage("Could not extract video file! This link might be a Cloud Storage link or unsupported.");
          setErrorModalOpen(true);
          return;
        }

        const currentValues = getValues();
        let newDate = new Date();
        if (datePublished) {
          const parsed = new Date(datePublished);
          if (!isNaN(parsed.getTime())) newDate = parsed;
        }
        setCreationDate(newDate);

        reset({
          ...currentValues,
          title: title || "",
          description: description || "",
          createdAt: newDate,
          duration: duration ? Math.round(duration) : 0,
        });

        setVideoMetadata(prev => ({
          ...prev,
          videoUrl: videoUrl,
          thumbnailUrl: image || undefined,
          size: fileSize || "External",
          duration: duration ? Math.round(duration) : undefined,
          resolution: width && height ? `${width}x${height}` : undefined,
        }));

        // Fallback: read the resolution from the video's own metadata.
        if (!(width && height)) {
          await new Promise<void>((resolve) => {
            const probe = document.createElement("video");
            probe.preload = "metadata";
            const finish = () => {
              probe.removeAttribute("src");
              resolve();
            };
            probe.onloadedmetadata = () => {
              if (probe.videoWidth && probe.videoHeight) {
                setVideoMetadata(prev => ({ ...prev, resolution: `${probe.videoWidth}x${probe.videoHeight}` }));
              }
              finish();
            };
            probe.onerror = finish;
            window.setTimeout(finish, 6000);
            probe.src = videoUrl;
          });
        }

        setImportStep(3);
        setPreview(null);
      } else {
        setErrorMessage("Failed to import link. Please check if it's valid.");
        setErrorModalOpen(true);
      }
    } catch {
      setErrorMessage("An error occurred during import.");
      setErrorModalOpen(true);
    } finally {
      setIsScraping(false);
    }
  };

  const onSubmit: SubmitHandler<VideoUploadForm> = async (data) => {
    if (uploadMode === "file" && !preview) return;
    if (uploadMode === "link" && !videoMetadata.videoUrl) return;

    try {
      let videoPath = "";
      let thumbnailPath = "";

      if (uploadMode === "file" && preview) {
        setUploadStatus({ stage: 'uploading', message: 'Uploading...', progress: 0 });

        const formData = new FormData();
        formData.append('title', data.title);
        formData.append('compress', "true");
        formData.append('qualityMode', qualityMode.toString());
        if (editSpec && editSpec.segments.length > 0) {
          // Edited upload: every clip file plus the spec; the server trims and concatenates in one pass.
          editorClips.forEach((clip) => formData.append('clips', clip.file, clip.name));
          formData.append('editSpec', JSON.stringify(editSpec));
        } else {
          formData.append('video', preview);
        }

        const uploadResponse = await postFormWithProgress<{ path: string; thumbnailPath: string }>(
          '/api/compress',
          formData,
          (percent) => setUploadStatus({ stage: 'uploading', message: 'Uploading...', progress: percent }),
          () => setUploadStatus({ stage: 'compressing', message: 'Processing video...' })
        );

        if (!uploadResponse.ok || !uploadResponse.data) {
          setUploadStatus({ stage: 'error', message: 'File upload failed' });
          return;
        }

        videoPath = uploadResponse.data.path;
        thumbnailPath = uploadResponse.data.thumbnailPath;      } else if (uploadMode === "link") {
        setUploadStatus({ stage: 'uploading', message: 'Importing to storage (R2)...', progress: 30 });

        const importResponse = await fetch('/api/upload-from-url', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            videoUrl: videoMetadata.videoUrl,
            thumbnailUrl: videoMetadata.thumbnailUrl,
            title: data.title
          }),
        });

        if (!importResponse.ok) {
          setUploadStatus({ stage: 'error', message: 'Failed to import files to storage' });
          return;
        }

        const importResult = await importResponse.json();
        videoPath = importResult.videoPath;
        thumbnailPath = importResult.thumbnailPath;
      }

      const { video: _video, thumbnail: _thumbnail, ...metadata } = data;
      const videoData = { ...metadata, id: "", uploadedAt: new Date() };

      await createVideo(videoData, videoPath, thumbnailPath);

      queryClient.invalidateQueries({ queryKey: queryKeys.videos.all });
      setUploadStatus({ stage: 'done', message: 'Upload complete!', progress: 100 });
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'digest' in error && typeof error.digest === 'string' && error.digest.startsWith('NEXT_REDIRECT')) {
        return;
      }
      setUploadStatus({ stage: 'error', message: 'Error uploading video' });
    }
  }

  const editedSegments = editSpec?.segments ?? [];
  const editedDuration = editedSegments.reduce((sum, s) => sum + (s.end - s.start), 0);
  const pillItems: MediaPillItem[] = [
    { key: "duration", icon: Clock, label: videoMetadata.duration ? formatDuration(videoMetadata.duration) : "...", title: "Duration" },
    { key: "size", icon: HardDrive, label: videoMetadata.size || "...", title: "File size" },
    { key: "res", icon: Monitor, label: videoMetadata.resolution || "...", title: "Resolution" },
  ];
  if (editedSegments.length > 0) {
    pillItems.push({
      key: "edited",
      icon: Scissors,
      label: `Edited · ${editedSegments.length} segment${editedSegments.length !== 1 ? "s" : ""} · ${formatDuration(editedDuration)}`,
      tone: "success",
    });
  }

  const hasStageMedia = Boolean(preview || videoMetadata.videoUrl);

  return (
    <PageShell variant="default">
      <PageHeader icon={Clapperboard} title="Upload clip" subtitle="Add a new video to the archive" />

        <Modal isOpen={errorModalOpen} onOpenChange={setErrorModalOpen} backdrop="blur">
          <ModalContent className="glass-panel border border-border text-foreground bg-elevated">
            {(onClose) => (
              <>
                <ModalHeader className="flex flex-col gap-1">Import Error</ModalHeader>
                <ModalBody>
                  <p>{errorMessage}</p>
                </ModalBody>
                <ModalFooter>
                  <Button color="danger" variant="light" onPress={onClose}>
                    Close
                  </Button>
                </ModalFooter>
              </>
            )}
          </ModalContent>
        </Modal>

        {/* Video Editor Modal */}
        <Modal
          isOpen={isEditorOpen}
          onOpenChange={setIsEditorOpen}
          backdrop="blur"
          classNames={{
            base: "bg-elevated border border-border max-w-[min(1280px,96vw)] max-h-[92dvh]",
            header: "border-b border-border",
            body: "overflow-hidden p-4",
          }}
        >
          <ModalContent className="max-h-[92dvh]">
            {() => (
              <>
                <ModalHeader className="text-foreground">Edit Clip</ModalHeader>
                <ModalBody className="overflow-hidden p-4">
                  {editorClips.length > 0 && (
                    <VideoEditor
                      initialClips={editorClips}
                      initialSegments={editorSegments}
                      onSave={(result: VideoEditorResult) => {
                        setEditorClips(result.clips);
                        setEditorSegments(result.segments);
                        setEditSpec(result.spec);
                        setIsEditorOpen(false);
                      }}
                      onCancel={() => setIsEditorOpen(false)}
                    />
                  )}
                </ModalBody>
              </>
            )}
          </ModalContent>
        </Modal>

        <div className="grid min-h-0 flex-1 gap-6 xl:grid-cols-[minmax(0,1fr)_400px]">
          <div className="flex min-h-0 flex-col gap-4">
              <div className="flex justify-center">
                <Tabs
                  aria-label="Upload Method"
                  radius="full"
                  variant="bordered"
                  selectedKey={uploadMode}
                  onSelectionChange={(k) => {
                    setUploadMode(k as "file" | "link");
                    if (k === 'file') {
                      setVideoMetadata(prev => ({ ...prev, videoUrl: undefined, thumbnailUrl: undefined }));
                    } else {
                      clearFileState();
                    }
                  }}
                  classNames={{
                    tabList: "bg-default border border-border backdrop-blur-md p-1",
                    cursor: "bg-accent-soft shadow-none",
                    tabContent: "text-muted-foreground group-data-[selected=true]:text-foreground font-bold"
                  }}
                >
                  <Tab key="file" title={<div className="flex items-center gap-2 px-2"><CloudUpload size="1em" /><span>File Upload</span></div>} />
                  <Tab key="link" title={<div className="flex items-center gap-2 px-2"><LinkIcon size="1em" /><span>Medal.tv Link</span></div>} />
                </Tabs>
              </div>

              <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-2xl border border-border bg-black group/preview">
                <AnimatePresence mode="wait">
                  {uploadMode === "file" ? (
                    <motion.div
                      key={preview ? "file-preview" : "file-drop"}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.18 }}
                      className="absolute inset-0"
                    >
                      {preview ? (
                        <div className="relative flex h-full w-full items-center justify-center">
                          {editSpec && editSpec.segments.length > 0 ? (
                            <SegmentPreviewPlayer clips={editorClips} segments={editorSegments} />
                          ) : (
                            <video src={previewUrl ?? undefined} controls className="max-h-full max-w-full object-contain" />
                          )}
                          <button
                            type="button"
                            onClick={clearFileState}
                            className="absolute right-4 top-4 z-50 flex h-10 w-10 items-center justify-center rounded-full border border-border bg-black/60 text-white opacity-0 transition-opacity duration-150 group-hover/preview:opacity-100 hover:bg-danger"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      ) : (
                        <GlassDropZone
                          onFileSelect={handleFileChange}
                          title="Upload Video"
                          subtitle="MP4, WebM (Max 500MB)"
                          className="h-full min-h-0 rounded-2xl border-none bg-default/40"
                        />
                      )}
                    </motion.div>
                  ) : (
                    <motion.div
                      key={videoMetadata.videoUrl ? "link-preview" : "link-import"}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.18 }}
                      className="absolute inset-0 flex flex-col items-center justify-center p-6"
                    >
                      {videoMetadata.videoUrl ? (
                        <div className="relative flex h-full w-full items-center justify-center">
                          <video
                            src={videoMetadata.videoUrl}
                            poster={videoMetadata.thumbnailUrl}
                            controls
                            className="max-h-full max-w-full object-contain"
                          />
                          <button
                            type="button"
                            onClick={() => setVideoMetadata((prev) => ({ ...prev, videoUrl: undefined }))}
                            className="absolute right-4 top-4 z-50 flex h-10 w-10 items-center justify-center rounded-full border border-border bg-black/60 text-white hover:bg-danger"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      ) : isScraping ? (
                        <ImportProgress step={importStep} />
                      ) : (
                        <div className="w-full max-w-sm space-y-6 text-center">
                          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-2xl border border-border bg-default">
                            <LinkIcon size={28} className="text-foreground" />
                          </div>
                          <h3 className="text-xl font-bold text-foreground">Import from Medal.tv</h3>
                          <div className="flex flex-col gap-3">
                            <Input
                              placeholder="https://medal.tv/clip/..."
                              value={linkUrl}
                              onValueChange={setLinkUrl}
                              variant="bordered"
                              classNames={FIELD_INPUT}
                            />
                            <Button
                              type="button"
                              size="lg"
                              onPress={handleImportLink}
                              isLoading={isScraping}
                              className="h-12 bg-primary text-sm font-bold text-primary-foreground hover:opacity-90"
                            >
                              Import Clip
                            </Button>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <motion.div layout transition={LAYOUT} className="min-h-8">
                <AnimatePresence mode="wait">
                  {hasStageMedia ? (
                    <motion.div
                      key="pills"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.15 }}
                    >
                      <MediaPillRow items={pillItems}>
                        {uploadMode === "file" && preview && (
                          <Button
                            size="sm"
                            variant="flat"
                            className="h-8 rounded-lg border border-border bg-default px-3 font-medium text-foreground"
                            startContent={<Scissors size={14} />}
                            onPress={() => setIsEditorOpen(true)}
                          >
                            Edit / Trim
                          </Button>
                        )}
                      </MediaPillRow>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="pill-placeholders"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.15 }}
                    >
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
                  <h4 className="text-sm font-bold text-foreground">Processing Info</h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {uploadMode === 'file'
                      ? "Videos are automatically compressed using specialized codecs for optimal web performance without visible quality loss."
                      : "Medal clips are already optimized. We'll import the source file directly to our secure storage."}
                  </p>
                </div>
              </div>

              {uploadMode === 'file' && (
                <div className="pt-2 pl-14">
                  <Checkbox
                    isSelected={qualityMode}
                    onValueChange={setQualityMode}
                    size="sm"
                    classNames={{ label: "text-muted-foreground text-xs font-bold", wrapper: "after:bg-primary" }}
                  >
                    Enable High Quality Mode (Maximum Bitrate)
                  </Checkbox>
                </div>
              )}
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
                    titlePlaceholder="Name this clip"
                    descriptionPlaceholder="Tell the story behind this clip..."
                    participantsPlaceholder="Who is in this clip?"
                    dateVerb="Recorded"
                    dateSource={uploadMode === "link" ? "from Medal" : "from file"}
                    autoDate={creationDate}
                  />
                </div>
                <div className="shrink-0 space-y-4 border-t border-divider p-4 md:p-5">
                  {uploadStatus.stage !== "idle" && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="space-y-3 rounded-2xl border border-border bg-default p-4"
                    >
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
                      startContent={<Film size={16} />}
                      onPress={() => handleSubmit(onSubmit)()}
                      isLoading={
                        uploadStatus.stage !== "idle" &&
                        uploadStatus.stage !== "done" &&
                        uploadStatus.stage !== "error"
                      }
                    >
                      Publish Clip
                    </Button>
                    <Button as={Link} href="/videos" variant="bordered" size="lg" className={SECONDARY_CTA}>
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
