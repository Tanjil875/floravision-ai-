import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import type { IdentifyResponse } from "../types";
import { useApp } from "../context/AppContext";
import { demoSpecies } from "../data/demoSpecies";
import { identifyPlant, ApiError } from "../lib/api";
import { validateImageFile } from "../lib/image";
import { cn, confidencePercent, fileSizeLabel } from "../lib/utils";
import { PageHeader } from "../components/PageHeader";
import { Button, buttonStyles } from "../components/Button";
import { Badge, Skeleton } from "../components/Feedback";
import { ConfidenceRing } from "../components/ConfidenceRing";
import { SavePlantDialog, type SaveDraft } from "../components/SavePlantDialog";

type Mode = "camera" | "upload";
type CameraState = "idle" | "starting" | "live" | "denied" | "notfound" | "busy" | "error";
type Status = "idle" | "identifying" | "done" | "error";

interface PreviewState {
  file: Blob;
  url: string;
  name: string;
  size: number;
  sampleSlug?: string;
  sampleName?: string;
}

const organs = [
  { id: "auto", label: "Auto" },
  { id: "leaf", label: "Leaf" },
  { id: "flower", label: "Flower" },
  { id: "fruit", label: "Fruit" },
];

const samples = demoSpecies.map((species) => ({
  slug: species.slug,
  common: species.commonName,
  scientific: species.scientificName,
  image: species.image,
}));

export default function IdentifyPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialMode = (searchParams.get("mode") as Mode) || "camera";
  const [mode, setMode] = useState<Mode>(["camera", "upload"].includes(initialMode) ? initialMode : "camera");
  const [organ, setOrgan] = useState("auto");
  const [preview, setPreview] = useState<PreviewState | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [result, setResult] = useState<IdentifyResponse | null>(null);
  const [error, setError] = useState<{ message: string; code?: string } | null>(null);
  const [cameraState, setCameraState] = useState<CameraState>("idle");
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facing, setFacing] = useState<"environment" | "user">("environment");
  const [videoReady, setVideoReady] = useState(false);
  const [analysisStep, setAnalysisStep] = useState(0);
  const [saveOpen, setSaveOpen] = useState(false);
  const [saveDraft, setSaveDraft] = useState<SaveDraft | null>(null);
  const [preparingSave, setPreparingSave] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const { config, configError, addToast } = useApp();

  const demoMode = config ? !config.plantNet : false;
  const best = result?.results?.[0] ?? null;
  const detailLink = best ? `/plant/${best.slug || ""}` : "#";

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setVideoReady(false);
    setCameraState("idle");
  }, []);

  useEffect(() => {
    if (mode !== "camera") stopCamera();
  }, [mode, stopCamera]);

  useEffect(() => {
    return () => {
      stopCamera();
      if (preview?.url.startsWith("blob:")) URL.revokeObjectURL(preview.url);
    };
  }, []);

  useEffect(() => {
    if (status !== "identifying") return;
    setAnalysisStep(0);
    const timer = window.setInterval(() => {
      setAnalysisStep((step) => Math.min(step + 1, 2));
    }, 850);
    return () => window.clearInterval(timer);
  }, [status]);

  function changeMode(next: Mode) {
    if (next === mode) return;
    stopCamera();
    if (preview?.url.startsWith("blob:")) URL.revokeObjectURL(preview.url);
    setPreview(null);
    setError(null);
    setMode(next);
    setSearchParams(next === "camera" ? {} : { mode: next }, { replace: true });
  }

  async function startCamera(nextFacing: "environment" | "user" = facing) {
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraState("error");
      setCameraError("This browser does not support camera access. Use the upload tab instead.");
      return;
    }
    setCameraState("starting");
    setCameraError(null);
    setVideoReady(false);
    try {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: { ideal: nextFacing }, width: { ideal: 1920 }, height: { ideal: 1440 } },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => undefined);
      }
      setCameraState("live");
      setVideoReady(true);
    } catch (cameraFailure) {
      const name = (cameraFailure as DOMException)?.name;
      if (name === "NotAllowedError" || name === "SecurityError") {
        setCameraState("denied");
        setCameraError("Camera permission was denied. Allow camera access in your browser's site settings.");
      } else if (name === "NotFoundError" || name === "OverconstrainedError") {
        setCameraState("notfound");
        setCameraError("No camera was found on this device. You can still upload a photograph.");
      } else if (name === "NotReadableError") {
        setCameraState("busy");
        setCameraError("The camera is already in use by another app. Close that app and try again.");
      } else {
        setCameraState("error");
        setCameraError("The camera could not be started. Check your browser permissions or upload a photo.");
      }
    }
  }

  function capturePhoto() {
    const video = videoRef.current;
    if (!video || !video.videoWidth) {
      addToast("The camera is not ready yet. Wait a moment and try again.", "error");
      return;
    }
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext("2d");
    if (!context) return;
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], "camera-capture.jpg", { type: "image/jpeg" });
        if (preview?.url.startsWith("blob:")) URL.revokeObjectURL(preview.url);
        setPreview({ file, url: URL.createObjectURL(blob), name: "Camera capture", size: blob.size });
        stopCamera();
        setResult(null);
        setError(null);
        setStatus("idle");
      },
      "image/jpeg",
      0.92,
    );
  }

  async function handleFile(file: File | undefined | null) {
    if (!file) return;
    const validationError = validateImageFile(file);
    if (validationError) {
      addToast(validationError, "error");
      return;
    }
    if (preview?.url.startsWith("blob:")) URL.revokeObjectURL(preview.url);
    setPreview({ file, url: URL.createObjectURL(file), name: file.name, size: file.size });
    setResult(null);
    setError(null);
    setStatus("idle");
    setMode("upload");
  }

  async function chooseSample(sample: (typeof samples)[number]) {
    try {
      const response = await fetch(sample.image);
      const blob = await response.blob();
      const file = new File([blob], `${sample.slug}.jpg`, { type: blob.type || "image/jpeg" });
      if (preview?.url.startsWith("blob:")) URL.revokeObjectURL(preview.url);
      setPreview({ file, url: sample.image, name: `${sample.common} — sample photograph`, size: file.size, sampleSlug: sample.slug, sampleName: sample.common });
      setResult(null);
      setError(null);
      setStatus("idle");
    } catch {
      addToast("Could not load that sample photograph.", "error");
    }
  }

  async function identifyPlantFn() {
    if (!preview) {
      addToast("Choose a photo or capture one first.", "error");
      return;
    }
    if (demoMode && !preview.sampleSlug) {
      setError({
        message: "Demo mode can only analyse the six curated sample specimens. Add a PlantNet API key for live identification of your own photos, or pick a sample.",
        code: "DEMO_REQUIRES_SAMPLE",
      });
      setStatus("error");
      return;
    }
    setStatus("identifying");
    try {
      await new Promise((resolve) => window.setTimeout(resolve, demoMode ? 900 : 0));
      const response = await identifyPlant({ file: preview.file, filename: preview.name, organ, sampleSlug: preview.sampleSlug });
      setResult(response);
      setStatus("done");
      void resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (failure) {
      const apiError = failure instanceof ApiError ? failure : null;
      setError({ message: apiError?.message || "Identification failed. Please try again.", code: apiError?.code });
      setStatus("error");
    }
  }

  async function openSaveDialog() {
    if (!best || !preview) return;
    setPreparingSave(true);
    try {
      const image = preview.sampleSlug ? `/images/plants/${preview.sampleSlug}.jpg` : preview.url;
      setSaveDraft({
        slug: best.slug,
        commonName: best.commonName || best.scientificName,
        scientificName: best.scientificName,
        family: best.family,
        image,
        confidence: best.confidence,
        source: result?.demo ? "demo" : "plantnet",
        demo: Boolean(result?.demo),
      });
      setSaveOpen(true);
    } catch {
      addToast("Could not prepare the photograph for saving.", "error");
    } finally {
      setPreparingSave(false);
    }
  }

  const steps = demoMode
    ? ["Loading the curated demonstration record", "Attaching the botanical profile", "Preparing your result"]
    : ["Preparing the specimen image", "Comparing leaf, flower and fruit features", "Consulting botanical references"];

  return (
    <div className="min-h-screen">
      <PageHeader
        eyebrow="AI plant scanner"
        title="Put a plant under the lens."
        description="Use your camera or upload a photograph."
        actions={
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-medium text-forest/60">
              {config?.plantNet ? "Live AI" : "Demo mode"}
            </span>
          </div>
        }
      />

      <div className="container-page py-8 sm:py-10">
        {configError && (
          <div className="mb-5 flex items-start gap-3 rounded-2xl border border-clay/20 bg-clay/[0.05] px-4 py-3 text-[12.5px] text-clay">
            <div>
              <p className="font-medium">The identification server is not reachable.</p>
              <p className="mt-0.5 text-clay/80">
                Run <code className="rounded bg-clay/10 px-1 py-0.5">npm run dev</code> in the project folder.
              </p>
            </div>
          </div>
        )}

        {demoMode && (
          <div className="mb-6 overflow-hidden rounded-2xl border border-gold/25 bg-gold/[0.06] px-4 py-3">
            <p className="text-[12px] leading-relaxed text-[#6f5719]">
              <span className="font-semibold">Demo mode is active.</span> Sample specimens load curated records. Your own
              photos need a PlantNet API key.
            </p>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[1fr_420px] lg:items-start lg:gap-8">
          {/* Capture deck */}
          <section className={cn("rounded-[26px] border border-dark/10 p-4 shadow-soft sm:p-6", "bg-[#FCFBF6] text-ink")}>
            <div className="grid grid-cols-2 gap-1 rounded-full border border-dark/10 p-1" role="tablist" aria-label="Identification method">
              {[
                { id: "camera" as Mode, label: "Camera" },
                { id: "upload" as Mode, label: "Upload" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={mode === tab.id}
                  onClick={() => changeMode(tab.id)}
                  className={cn(
                    "flex h-10 items-center justify-center gap-1.5 rounded-full text-[12.5px] font-medium transition",
                    mode === tab.id ? "bg-forest text-cream shadow-sm" : "text-dark/50 hover:text-forest",
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="mt-4 overflow-hidden rounded-[20px] border border-dark/10">
              {preview ? (
                <div className="relative aspect-[4/3]">
                  <img src={preview.url} alt="Selected plant specimen" className="h-full w-full object-cover" />
                  <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 bg-gradient-to-b from-dark/60 to-transparent p-3">
                    <span className="rounded-full bg-dark/40 px-2.5 py-1 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-cream/90 backdrop-blur">
                      {preview.sampleSlug ? "Sample specimen" : "Your photograph"}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (preview.url.startsWith("blob:")) URL.revokeObjectURL(preview.url);
                        setPreview(null);
                        setResult(null);
                        setError(null);
                        setStatus("idle");
                        if (mode === "camera") void startCamera();
                      }}
                      aria-label="Remove photograph"
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-dark/40 text-cream backdrop-blur transition hover:bg-dark/60"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                    </button>
                  </div>
                  {status === "identifying" && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-dark/70 px-6 backdrop-blur-[2px]">
                      <div className="relative flex h-14 w-14 items-center justify-center rounded-full border border-cream/25 bg-cream/10">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6 animate-pulse text-cream"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                      </div>
                      <p className="mt-4 text-[13px] font-medium text-cream">{demoMode ? "Loading demonstration record" : "Analysing your specimen"}</p>
                      <div className="mt-4 w-full max-w-[260px] space-y-2">
                        {steps.map((step, i) => (
                          <div key={i} className={cn("flex items-center gap-2 text-[11px] transition", i <= analysisStep ? "text-cream/85" : "text-cream/35")}>
                            {i < analysisStep ? (
                              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-3 w-3 text-sage"><polyline points="20 6 9 17 4 12"/></svg>
                            ) : i === analysisStep ? (
                              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-3 w-3 animate-spin text-sage"><line x1="12" y1="2" x2="12" y2="22"/><path d="M4.93 4.93l1.41 1.41M17.66 17.66l1.41-1.41M2 12h20M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>
                            ) : (
                              <span className="h-1 w-1 rounded-full bg-current"/>
                            )}
                            {step}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : mode === "camera" ? (
                <div className="relative aspect-[4/3] bg-dark/5">
                  {cameraState === "live" && (
                    <>
                      <video ref={videoRef} playsInline muted autoPlay className="h-full w-full object-cover" />
                      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 bg-gradient-to-t from-dark/65 to-transparent p-4">
                        <button
                          type="button"
                          onClick={() => { setFacing((f) => (f === "environment" ? "user" : "environment")); void startCamera(); }}
                          aria-label="Switch camera"
                          className="flex h-10 w-10 items-center justify-center rounded-full bg-dark/30 text-cream backdrop-blur transition hover:bg-dark/40"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-4-4h-3a4 4 0 0 0-4 4v2"/><circle cx="17" cy="17" r="4"/></svg>
                        </button>
                        <button
                          type="button"
                          onClick={capturePhoto}
                          disabled={!videoReady}
                          aria-label="Capture photograph"
                          className="group flex h-16 w-16 items-center justify-center rounded-full border-4 border-cream/40 bg-cream/20 backdrop-blur transition hover:bg-cream/30 disabled:opacity-40"
                        >
                          <span className="h-11 w-11 rounded-full bg-cream transition group-active:scale-90" />
                        </button>
                        <span className="h-10 w-10" aria-hidden="true" />
                      </div>
                    </>
                  )}
                  {cameraState === "starting" && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-7 w-7 animate-spin text-sage"><line x1="12" y1="2" x2="12" y2="22"/><path d="M4.93 4.93l1.41 1.41M17.66 17.66l1.41-1.41M2 12h20M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>
                      <p className="mt-3 text-[13px] text-dark/60">Starting the camera…</p>
                    </div>
                  )}
                  {(cameraState === "denied" || cameraState === "notfound" || cameraState === "busy" || cameraState === "error") && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-dark/10 text-sage">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><path d="M1 1v22h22V1H1zm0 0L23 23m0-9.67V3a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1v9.67M16 3.67V21a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V3.67M23 23L1 1"/></svg>
                      </div>
                      <p className="mt-3 max-w-xs text-[12.5px] leading-relaxed text-dark/50">{cameraError}</p>
                      <div className="mt-4 flex flex-wrap justify-center gap-2">
                        <Button variant="cream" size="sm" onClick={() => void startCamera()}>
                          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0 2-2h-3l-5-5z"/><circle cx="12" cy="13" r="3"/></svg>
                          Try again
                        </Button>
                        <Button variant="secondary" size="sm" className="border-dark/25 text-dark hover:bg-dark/5" onClick={() => changeMode("upload")}>
                          Upload instead
                        </Button>
                      </div>
                    </div>
                  )}
                  {cameraState === "idle" && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
                      <div className="flex h-14 w-14 items-center justify-center rounded-full border border-dark/15 bg-dark/5 text-sage">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0 2-2h-3l-5-5z"/><circle cx="12" cy="13" r="3"/></svg>
                      </div>
                      <p className="mt-4 text-[14px] font-medium text-dark">Camera is off</p>
                      <p className="mt-1 max-w-[250px] text-[11.5px] leading-relaxed text-dark/40">Your browser will ask for permission. Nothing is recorded until you capture a photo.</p>
                      <Button variant="cream" size="sm" className="mt-4" onClick={() => void startCamera()}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0 2-2h-3l-5-5z"/><circle cx="12" cy="13" r="3"/></svg>
                        Start camera
                      </Button>
                    </div>
                  )}
                </div>
              ) : (
                <label
                  htmlFor="plant-upload"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    void handleFile((e.dataTransfer.files ?? [])[0]);
                  }}
                  className="flex aspect-[4/3] cursor-pointer flex-col items-center justify-center px-6 text-center transition hover:bg-dark/5"
                >
                  <input
                    ref={fileInputRef}
                    id="plant-upload"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    onChange={(e) => {
                      void handleFile((e.target.files ?? [])[0]);
                      e.target.value = "";
                    }}
                  />
                  <div className="flex h-14 w-14 items-center justify-center rounded-full border border-dark/10 bg-dark/5 text-sage">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
                  </div>
                  <p className="mt-4 text-[14px] font-medium text-dark">Drop a photograph here</p>
                  <p className="mt-1 text-[11.5px] text-dark/40">or tap to browse · JPG, PNG, WEBP · up to 12 MB</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-dark/15 px-4 py-2 text-[11.5px] font-medium text-dark/70">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                    Choose a photo
                  </span>
                  <p className="mt-2 px-1 text-[10px] leading-relaxed text-dark/45 text-center">
                    Drag a photo onto the upload area, or tap “Choose a photo” to browse your device.
                  </p>
                </label>
              )}
            </div>
          </section>

          {preview && status !== "identifying" && (
            <div className="lg:col-span-2 pt-4">
              <div className="flex items-center justify-between gap-3 mb-3">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-dark/50">What is in the photo?</p>
              </div>
              <div className="mt-2 flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                {organs.map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    role="tab"
                    aria-pressed={organ === o.id}
                    onClick={() => setOrgan(o.id)}
                    className={cn(
                      "flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-2 text-[11.5px] font-medium transition",
                      organ === o.id ? "border-forest bg-forest text-cream" : "border-dark/15 bg-dark/5 text-dark/50 hover:border-forest/30 hover:text-forest",
                    )}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
              <div className="mt-3 flex gap-2">
                <Button variant="primary" size="lg" full onClick={() => void identifyPlantFn()}>
                  Identify plant
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  full
                  onClick={() => {
                    if (preview.url.startsWith("blob:")) URL.revokeObjectURL(preview.url);
                    setPreview(null);
                    setResult(null);
                    setError(null);
                    setStatus("idle");
                  }}
                >
                  Remove photograph
                </Button>
              </div>
              <p className="mt-2 px-1 text-[10px] leading-relaxed text-dark/45 text-center">
                {preview.name} · {fileSizeLabel(preview.size)}{preview.sampleSlug ? " · curated sample" : ""}
              </p>
            </div>
          )}

          {demoMode && !preview && (
            <div className="lg:col-span-2 pt-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-dark/60 mb-3">Sample Specimens</p>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {samples.map((sample) => (
                  <button
                    key={sample.slug}
                    type="button"
                    onClick={() => chooseSample(sample)}
                    className="aspect-square overflow-hidden rounded-xl border border-dark/10 bg-sage group"
                  >
                    <img src={sample.image} alt={sample.common} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                    <div className="absolute inset-x-0 bottom-0 p-2 bg-black/40 backdrop-blur-sm">
                      <p className="truncate text-[9px] font-medium text-cream leading-tight">{sample.common}</p>
                      <p className="truncate text-[7.5px] italic text-cream/70">{sample.scientific}</p>
                    </div>
                  </button>
                ))}
              </div>
              <p className="mt-2 px-1 text-[10px] leading-relaxed text-dark/45 text-center">The six documented exhibition specimens.</p>
            </div>
          )}
        </div>

        <div ref={resultRef} className="scroll-mt-24">
          {status === "identifying" && (
            <section className={cn("rounded-[26px] border border-dark/10 p-4 shadow-soft sm:p-5", "bg-[#FCFBF6]")}>
              <div className="flex items-center justify-between">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-3 w-12" />
              </div>
              <div className="mt-5 flex items-center gap-4">
                <Skeleton className="h-24 w-24 rounded-2xl" />
                <div className="flex-1 space-y-2.5">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-6 w-44" />
                  <Skeleton className="h-3 w-32" />
                </div>
              </div>
              <div className="mt-5 space-y-2">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-3/4" />
              </div>
              <p className="mt-4 flex items-center gap-2 text-[11.5px] text-dark/50">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5 text-sage"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                {demoMode ? "Loading a curated demonstration record." : "PlantNet is analysing your photo."}
              </p>
            </section>
          )}

          {status === "error" && error && (
            <section className={cn("animate-pop-in rounded-[26px] border border-clay/20 p-5 shadow-soft sm:p-6", "bg-[#FCFBF6]")}>
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-clay/10 text-clay">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><path d="m10.29 3.86 1.95 4.06a2 2 0 0 0 1.32 1.32l4.06 1.95a1 1 0 0 1 1.32 1.32l-1.95 4.06a2 2 0 0 0-.5 1.84l-4.06 1.95a1 1 0 0 1-1.32 0l-4.06-1.95a2 2 0 0 0-.5-1.84l1.95-4.06a1 1 0 0 1 .5-.84l4.06-1.95a1 1 0 0 1 1.32-.32z"/></svg>
              </div>
              <h2 className="mt-4 text-[24px] leading-tight text-dark">That didn't work.</h2>
              <p className="mt-2 text-[13px] leading-relaxed text-dark/60">{error.message}</p>
              {error.code === "DEMO_REQUIRES_SAMPLE" && (
                <div className="mt-4 rounded-2xl border border-gold/25 bg-gold/[0.06] p-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7a5f1c]">Two ways forward</p>
                  <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
                    <Button variant="sage" size="sm" onClick={() => changeMode("camera")}>
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/></svg>
                      Try a sample
                    </Button>
                    <Button variant="secondary" size="sm" onClick={() => changeMode("upload")}>Choose another photo</Button>
                  </div>
                </div>
              )}
              <div className="mt-5 flex flex-wrap gap-2">
                <Button variant="primary" size="md" onClick={() => void identifyPlantFn()}>
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0 2-2h-3l-5-5z"/><circle cx="12" cy="13" r="3"/></svg>
                  Try again
                </Button>
              </div>
            </section>
          )}

          {status === "done" && result && best && (
            <section className={cn("animate-pop-in overflow-hidden rounded-[26px] border border-dark/10 shadow-lift", "bg-[#FCFBF6]")}>
              <div className="flex items-center justify-between gap-3 border-b border-dark/5 px-4 py-3 sm:px-5">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-sage text-forest">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5"><polyline points="20 6 9 17 4 12"/></svg>
                  </span>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-sage">{result.demo ? "Demonstration result" : "Identification complete"}</p>
                </div>
                {result.demo ? <Badge tone="gold">Demo</Badge> : <Badge tone="sage">{result.provider}</Badge>}
              </div>
              <div className="p-4 sm:p-5">
                <div className="flex items-start gap-3.5">
                  <img src={preview?.url ?? `/images/plants/${best.slug}.jpg`} alt={best.commonName || best.scientificName} className="h-[88px] w-[88px] shrink-0 rounded-2xl object-cover sm:h-24 sm:w-24" />
                  <div className="min-w-0 flex-1">
                    <p className="eyebrow text-[9px]">{best.family || "Family not returned"}</p>
                    <h2 className="mt-1 truncate text-[24px] leading-tight sm:text-[27px] text-dark">{best.commonName || best.scientificName}</h2>
                    <p className="mt-0.5 truncate font-display text-[13.5px] italic text-dark/50">{best.scientificName}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      {best.genus && <span className="rounded-full bg-sage/60 px-2 py-0.5 text-[9.5px] font-medium text-forest">Genus {best.genus}</span>}
                      <span className="rounded-full bg-dark/5 px-2 py-0.5 text-[9.5px] font-medium text-dark/50">Organ: {organ === "auto" ? "auto" : organ}</span>
                    </div>
                  </div>
                  <ConfidenceRing value={best.confidence} size={82} className="hidden sm:inline-flex" />
                </div>
                <div className="mt-4 flex items-center justify-between gap-4 rounded-2xl bg-dark/5 px-3.5 py-3 sm:hidden">
                  <div>
                    <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-dark/40">Confidence</p>
                    <p className="text-[24px] leading-none text-dark tabular-nums">{confidencePercent(best.confidence)}%</p>
                  </div>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-dark/10">
                    <div className="h-full rounded-full bg-forest transition-all duration-1000" style={{ width: `${confidencePercent(best.confidence)}%` }} />
                  </div>
                </div>
                {result.demo && (
                  <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-gold/25 bg-gold/[0.07] px-3 py-2.5 text-[11px] leading-relaxed text-[#6f5719]">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 h-3.5 w-3.5 shrink-0"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
                    <p>
                      <span className="font-semibold">Demonstration result — not AI.</span>{" "}
                      {(result.notice || "").replace(/^Demonstration result:\s*/i, "").replace(/^\s*/, "").replace(/^./, (ch) => ch.toUpperCase())}
                    </p>
                  </div>
                )}
                {!result.demo && best.confidence < 0.5 && (
                  <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-clay/20 bg-clay/[0.05] px-3 py-2.5 text-[11px] leading-relaxed text-clay">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 h-3.5 w-3.5 shrink-0"><path d="m10.29 3.86 1.95 4.06a2 2 0 0 0 1.32 1.32l4.06 1.95a1 1 0 0 1 1.32 1.32l-1.95 4.06a2 2 0 0 0-.5 1.84l-4.06 1.95a1 1 0 0 1-1.32 0l-4.06-1.95a2 2 0 0 0-.5-1.84l1.95-4.06a1 1 0 0 1 .5-.84l4.06-1.95a1 1 0 0 1 1.32-.32z"/></svg>
                    <p>Low confidence. Try a closer, sharper photo of one leaf or flower.</p>
                  </div>
                )}
                {result.results.length > 1 && (
                  <div className="mt-5">
                    <div className="flex items-center justify-between">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-dark/40">Other possibilities</p>
                    </div>
                    <div className="mt-2 divide-y divide-dark/5">
                      {result.results.slice(1, 5).map((alt) => (
                        <div key={alt.scientificName} className="flex items-center gap-3 py-2.5">
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[12.5px] font-medium text-dark">{alt.commonName || alt.scientificName}</p>
                            <p className="truncate font-display text-[11px] italic text-dark/40">{alt.scientificName}</p>
                          </div>
                          <div className="h-1 w-16 overflow-hidden rounded-full bg-dark/10 sm:w-24">
                            <div className="h-full rounded-full bg-forest/60" style={{ width: `${confidencePercent(alt.confidence)}%` }} />
                          </div>
                          <span className="w-9 text-right text-[11px] tabular-nums text-dark/40">{confidencePercent(alt.confidence)}%</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                <div className="mt-5 grid gap-2 sm:grid-cols-2">
                  <Link to={detailLink} className={buttonStyles({ variant: "primary", size: "md" })}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
                    Detailed information
                  </Link>
                  <Button onClick={() => void openSaveDialog()} loading={preparingSave} variant="secondary" size="md">
                    Save to my library
                  </Button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (preview?.url.startsWith("blob:")) URL.revokeObjectURL(preview.url);
                    setPreview(null);
                    setResult(null);
                    setError(null);
                    setStatus("idle");
                    if (mode === "camera") void startCamera();
                  }}
                  className="mt-3 w-full text-center text-[11.5px] font-medium text-dark/50 underline-offset-4 hover:text-forest hover:underline"
                >
                  Identify another plant
                </button>
              </div>
            </section>
          )}

          {status === "idle" && !preview && (
            <section className={cn("relative overflow-hidden rounded-[26px] border border-dark/10 p-5 shadow-soft sm:p-6", "bg-[#FCFBF6]")}>
              <div className="flex items-center gap-2 text-sage">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><path d="M18.36 5.64a9 9 0 0 1 0 12.72m3.14-3.14a1 1 0 0 0-1.41 0L15 12m-1-5v10m11-10H3m17.5 10a1 1 0 0 0-1.41 0L15 12m-1 5v-10m11 10H3m17.5-10a1 1 0 0 0-1.41 0L15 12z"/></svg>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-dark/40">Your result will appear here</p>
              </div>
              <h2 className="mt-3 text-[27px] leading-[1.1] sm:text-[31px] text-dark">One clear photo is all it takes.</h2>
              <p className="mt-2 text-[13px] leading-relaxed text-dark/50">FloraVision returns the most likely species, a confidence score and alternative matches.</p>
            </section>
          )}

          <div className={cn("mt-8 flex flex-col gap-3 rounded-2xl border border-dark/10 px-4 py-3.5 text-[11.5px] leading-relaxed text-dark/40 sm:flex-row sm:items-center sm:justify-between", "bg-[#FCFBF6]")}>
            <p className="flex items-start gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sage"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              Photographs are analysed by your local server and sent to PlantNet only for identification.
            </p>
            <Link to="/explore" className="inline-flex shrink-0 items-center gap-1 font-medium text-sage hover:text-forest">
              Browse the plant atlas
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5"><path d="M13 7h6l-5 5-5-5v6"/></svg>
            </Link>
          </div>
        </div>

        <SavePlantDialog open={saveOpen} onClose={() => setSaveOpen(false)} draft={saveDraft} onSaved={() => { setSaveOpen(false); addToast("Saved to your herbarium.", "success"); }} />
      </div>
    </div>
  );
}
