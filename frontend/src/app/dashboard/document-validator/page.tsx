"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import {
  Camera,
  Upload,
  FileText,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  RefreshCw,
  Sparkles,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  Zap,
  Info,
  Maximize2,
  Trash2,
  Building,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";
import { API_BASE_URL } from "@/services/api";

interface ValidationEvaluation {
  status?: string;
  message?: string;
  verdict?: string;
  score?: number | null;
  score_rationale?: string;
  summary?: string;
  strengths?: string[];
  concerns?: string[];
  market_fit_rating?: string;
  execution_difficulty?: string;
  recommendations?: string[];
}

export default function DocumentValidatorPage() {
  const { success, error: toastError, info } = useToast();
  const [projects, setProjects] = useState<any[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>("");
  const [title, setTitle] = useState("");
  const [notesText, setNotesText] = useState("");
  const [activeTab, setActiveTab] = useState<"camera" | "upload" | "text">("camera");

  // Camera State
  const [cameraActive, setCameraActive] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  // Upload state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Result state
  const [isLoading, setIsLoading] = useState(false);
  const [evaluation, setEvaluation] = useState<ValidationEvaluation | null>(null);
  const [evaluatedTitle, setEvaluatedTitle] = useState("");

  // Load Projects
  useEffect(() => {
    async function loadProjects() {
      try {
        const res = await fetch(`${API_BASE_URL}/projects`);
        if (res.ok) {
          const list = await res.json();
          setProjects(list);
          if (list.length > 0) setSelectedProjectId(list[0].id);
        }
      } catch (e) {
        console.error(e);
      }
    }
    loadProjects();
  }, []);

  // Camera Management
  const startCamera = async () => {
    try {
      setCapturedImage(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      mediaStreamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setCameraActive(true);
      info("Camera activated. Point at your document, whiteboard, or startup notes.");
    } catch (err: any) {
      toastError("Could not access camera. Please allow camera permissions or upload an image file instead.");
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    setCameraActive(false);
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement("canvas");
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 480;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/png");
      setCapturedImage(dataUrl);
      stopCamera();
      success("Photo captured! Click 'Validate Startup Document' to evaluate.");
    }
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  // Form Submission
  const handleValidate = async () => {
    setIsLoading(true);
    setEvaluation(null);

    const docTitle = title.trim() || "Startup Pitch Document";
    setEvaluatedTitle(docTitle);

    try {
      if (activeTab === "camera" && capturedImage) {
        // Convert base64 dataUrl to blob
        const resBlob = await fetch(capturedImage);
        const blob = await resBlob.blob();
        const file = new File([blob], `${docTitle.toLowerCase().replace(/\s+/g, "_")}.png`, { type: "image/png" });

        const formData = new FormData();
        formData.append("file", file);
        formData.append("title", docTitle);
        if (selectedProjectId) formData.append("project_id", selectedProjectId);

        const res = await fetch(`${API_BASE_URL}/documents/upload`, {
          method: "POST",
          headers: localStorage.getItem("vp_access_token") ? { Authorization: `Bearer ${localStorage.getItem("vp_access_token")}` } : {},
          body: formData,
        });

        const data = await res.json();
        if (!res.ok) throw new Error(typeof data.detail === "string" ? data.detail : "Document analysis failed.");
        setEvaluation(data.evaluation);
        success("Document successfully analyzed and saved to knowledge vault!");
      } else if (activeTab === "upload" && selectedFile) {
        const formData = new FormData();
        formData.append("file", selectedFile);
        formData.append("title", docTitle);
        if (selectedProjectId) formData.append("project_id", selectedProjectId);

        const res = await fetch(`${API_BASE_URL}/documents/upload`, {
          method: "POST",
          headers: localStorage.getItem("vp_access_token") ? { Authorization: `Bearer ${localStorage.getItem("vp_access_token")}` } : {},
          body: formData,
        });

        const data = await res.json();
        if (!res.ok) throw new Error(typeof data.detail === "string" ? data.detail : "Upload analysis failed.");
        setEvaluation(data.evaluation);
        success("Document successfully processed and evaluated!");
      } else if (activeTab === "text" && notesText.trim()) {
        const res = await fetch(`${API_BASE_URL}/documents/validate-text`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(localStorage.getItem("vp_access_token") ? { Authorization: `Bearer ${localStorage.getItem("vp_access_token")}` } : {}),
          },
          body: JSON.stringify({
            title: docTitle,
            content: notesText,
            project_id: selectedProjectId || undefined,
          }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(typeof data.detail === "string" ? data.detail : "Text validation failed.");
        setEvaluation(data.evaluation);
        success("Startup pitch notes successfully validated!");
      } else {
        toastError("Please provide an image, upload a file, or write startup notes.");
      }
    } catch (err: any) {
      toastError(err.message || "Failed to validate document.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Startup Document & Camera Validator
            </h1>
            <Badge variant="brand">AI Scanner</Badge>
          </div>
          <p className="text-base text-slate-600 mt-1">
            Capture whiteboard notes with your camera or upload PDFs, pitch decks, and business plans to validate whether your startup idea is viable.
          </p>
        </div>

        {/* Project Selector */}
        {projects.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">Link to Startup:</span>
            <select
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="text-xs font-semibold bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 shadow-xs focus:ring-2 focus:ring-indigo-500"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.startup_name} ({p.industry})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Main Grid: Input Source on Left, Evaluation Result on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Capture / Upload Controls */}
        <div className="lg:col-span-6 space-y-4">
          <Card>
            <CardContent className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Document / Pitch Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Executive Summary Draft, Whiteboard Pitch Notes, Pitch Deck v1"
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>

              {/* Mode Tabs */}
              <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("camera");
                    stopCamera();
                  }}
                  className={`flex-1 py-1.5 rounded-lg transition flex items-center justify-center gap-1.5 ${
                    activeTab === "camera"
                      ? "bg-white text-indigo-700 font-bold shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Camera className="w-3.5 h-3.5 text-indigo-600" />
                  Live Camera
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("upload");
                    stopCamera();
                  }}
                  className={`flex-1 py-1.5 rounded-lg transition flex items-center justify-center gap-1.5 ${
                    activeTab === "upload"
                      ? "bg-white text-indigo-700 font-bold shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Upload className="w-3.5 h-3.5 text-indigo-600" />
                  Upload File (PDF/TXT)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("text");
                    stopCamera();
                  }}
                  className={`flex-1 py-1.5 rounded-lg transition flex items-center justify-center gap-1.5 ${
                    activeTab === "text"
                      ? "bg-white text-indigo-700 font-bold shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <FileText className="w-3.5 h-3.5 text-indigo-600" />
                  Type Notes
                </button>
              </div>

              {/* TAB 1: LIVE CAMERA */}
              {activeTab === "camera" && (
                <div className="space-y-3">
                  {!cameraActive && !capturedImage && (
                    <div className="border-2 border-dashed border-slate-200 rounded-2xl p-8 text-center flex flex-col items-center justify-center bg-slate-50/50">
                      <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3">
                        <Camera className="w-6 h-6" />
                      </div>
                      <h4 className="text-xs font-bold text-slate-800">
                        Scan Whiteboard or Written Startup Notes
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-1 max-w-xs">
                        Use your webcam or mobile camera to snap a photo of any pitch doc or handwritten notes.
                      </p>
                      <Button onClick={startCamera} size="sm" className="mt-4">
                        <Camera className="w-3.5 h-3.5 mr-1.5" />
                        Turn On Camera
                      </Button>
                    </div>
                  )}

                  {cameraActive && (
                    <div className="relative rounded-2xl overflow-hidden bg-black border border-slate-800 shadow-md">
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        className="w-full h-64 object-cover"
                      />
                      <div className="absolute bottom-3 inset-x-0 flex items-center justify-center gap-3">
                        <button
                          type="button"
                          onClick={capturePhoto}
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md transition"
                        >
                          <Camera className="w-4 h-4" />
                          Snap Photo
                        </button>
                        <button
                          type="button"
                          onClick={stopCamera}
                          className="px-3 py-2 bg-slate-800/80 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold backdrop-blur-xs transition"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}

                  {capturedImage && (
                    <div className="space-y-2">
                      <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-900 shadow-xs">
                        <Image
                          src={capturedImage}
                          alt="Captured document snapshot"
                          width={800}
                          height={512}
                          unoptimized
                          className="w-full h-64 object-contain"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setCapturedImage(null);
                            startCamera();
                          }}
                          className="absolute top-2 right-2 p-1.5 bg-black/60 hover:bg-black text-white rounded-lg text-xs backdrop-blur-xs flex items-center gap-1 transition"
                        >
                          <RefreshCw className="w-3 h-3" /> Retake
                        </button>
                      </div>
                      <p className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Snapshot captured ready for validation
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: UPLOAD FILE */}
              {activeTab === "upload" && (
                <div className="space-y-3">
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept=".pdf,.txt,.md,.csv,.png,.jpg,.jpeg"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        setSelectedFile(e.target.files[0]);
                        if (!title) setTitle(e.target.files[0].name.replace(/\.[^/.]+$/, ""));
                      }
                    }}
                    className="hidden"
                  />
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-slate-200 hover:border-indigo-400 rounded-2xl p-8 text-center flex flex-col items-center justify-center bg-slate-50/50 hover:bg-indigo-50/20 cursor-pointer transition"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3">
                      <Upload className="w-6 h-6" />
                    </div>
                    {selectedFile ? (
                      <div>
                        <p className="text-xs font-bold text-slate-800">{selectedFile.name}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {(selectedFile.size / 1024).toFixed(1)} KB • Click to choose different file
                        </p>
                      </div>
                    ) : (
                      <div>
                        <h4 className="text-xs font-bold text-slate-800">Choose PDF or Pitch Deck</h4>
                        <p className="text-[11px] text-slate-500 mt-1">
                          Supported: PDF, TXT, Markdown, CSV, or Image
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 3: TYPE NOTES */}
              {activeTab === "text" && (
                <div>
                  <textarea
                    rows={8}
                    value={notesText}
                    onChange={(e) => setNotesText(e.target.value)}
                    placeholder="Paste or write your startup pitch summary, customer problem, target pricing, and competitive angle..."
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
              )}

              {/* Action Button */}
              <Button
                onClick={handleValidate}
                disabled={isLoading}
                className="w-full font-bold shadow-xs py-2.5"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    Analyzing Startup Viability...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Validate Startup Document
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: AI Viability Verdict & Detailed Feedback */}
        <div className="lg:col-span-6 space-y-4">
          {!evaluation && !isLoading && (
            <div className="h-full min-h-[380px] bg-slate-50/80 rounded-2xl border border-slate-200 border-dashed flex flex-col items-center justify-center p-8 text-center text-slate-400">
              <div className="w-12 h-12 rounded-2xl bg-white text-slate-300 flex items-center justify-center mb-3 shadow-xs">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h4 className="text-xs font-bold text-slate-700">No Assessment Yet</h4>
              <p className="text-[11px] text-slate-500 mt-1 max-w-sm">
                Capture a photo or upload a startup document on the left to see an instant viability score, strengths, potential risks, and next steps.
              </p>
            </div>
          )}

          {isLoading && (
            <div className="h-full min-h-[380px] bg-white rounded-2xl border border-slate-200 flex flex-col items-center justify-center p-8 text-center">
              <Sparkles className="w-8 h-8 text-indigo-600 animate-spin mb-3" />
              <h4 className="text-sm font-bold text-slate-900">Validating Startup Viability</h4>
              <p className="text-xs text-slate-500 mt-1">
                Checking problem authenticity, target market size, and monetization feasibility...
              </p>
            </div>
          )}

          {evaluation && !isLoading && (
            <div className="space-y-4 animate-in fade-in zoom-in-95 duration-200">
              {/* Verdict Card */}
              <div
                className={`p-5 rounded-2xl border shadow-xs ${
                  (evaluation.score ?? 0) >= 80
                    ? "bg-emerald-50/60 border-emerald-200 text-emerald-950"
                    : (evaluation.score ?? 0) >= 65
                    ? "bg-amber-50/60 border-amber-200 text-amber-950"
                    : "bg-rose-50/60 border-rose-200 text-rose-950"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider opacity-70 block">
                      Startup Document Assessment
                    </span>
                    <h3 className="text-lg font-extrabold mt-0.5">{evaluation.verdict || "Assessment unavailable"}</h3>
                  </div>
                  <div className="text-right">
                    <span className="text-3xl font-black">{evaluation.score ?? "—"}</span>
                    <span className="text-xs opacity-70"> / 100 evidence score</span>
                  </div>
                </div>
                <p className="text-xs mt-3 leading-relaxed opacity-90">{evaluation.summary || evaluation.message || "The document could not be evaluated. Please try again."}</p>
                {evaluation.status === "evaluated" && <p className="text-[11px] mt-2 leading-relaxed opacity-75"><strong>Score basis:</strong> {evaluation.score_rationale || "This score reflects supporting detail in the document, not the company's probability of success."}</p>}

                {evaluation.status === "evaluated" && <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-black/10 text-xs">
                  <div>
                    <span className="text-[10px] uppercase font-bold opacity-70 block">Market Fit</span>
                    <strong className="font-semibold">{evaluation.market_fit_rating || "Insufficient Evidence"}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold opacity-70 block">
                      Execution Difficulty
                    </span>
                    <strong className="font-semibold">{evaluation.execution_difficulty || "Not assessed"}</strong>
                  </div>
                </div>}
              </div>

              {/* Strengths & Concerns */}
              {evaluation.status === "evaluated" && <Card>
                <CardContent className="p-5 space-y-4">
                  <div>
                    <h4 className="text-xs font-bold text-emerald-700 flex items-center gap-1.5 mb-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      Key Startup Strengths
                    </h4>
                    <ul className="space-y-1.5 text-xs text-slate-700">
                      {(evaluation.strengths || []).map((s, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-3 border-t border-slate-100">
                    <h4 className="text-xs font-bold text-amber-700 flex items-center gap-1.5 mb-2">
                      <AlertTriangle className="w-4 h-4 text-amber-600" />
                      Critical Concerns & Gaps
                    </h4>
                    <ul className="space-y-1.5 text-xs text-slate-700">
                      {(evaluation.concerns || []).map((c, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                          <span>{c}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-3 border-t border-slate-100">
                    <h4 className="text-xs font-bold text-indigo-700 flex items-center gap-1.5 mb-2">
                      <Zap className="w-4 h-4 text-indigo-600" />
                      Recommended Next Actions
                    </h4>
                    <ul className="space-y-1.5 text-xs text-slate-700">
                      {(evaluation.recommendations || []).map((r, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <ArrowRight className="w-3.5 h-3.5 text-indigo-500 mt-0.5 shrink-0" />
                          <span>{r}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
