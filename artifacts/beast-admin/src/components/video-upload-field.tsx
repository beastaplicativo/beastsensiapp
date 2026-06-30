import { useRef, useState } from "react";
import { Upload, X, PlayCircle, Link as LinkIcon, Loader2 } from "lucide-react";

interface VideoUploadFieldProps {
  value: string;
  onChange: (url: string) => void;
  token: string;
  label?: string;
  placeholder?: string;
  accentColor?: "primary" | "yellow";
}

export function VideoUploadField({
  value,
  onChange,
  token,
  label,
  placeholder = "O pega un link de YouTube / MP4...",
  accentColor = "primary",
}: VideoUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [showUrl, setShowUrl] = useState(false);

  const accent =
    accentColor === "yellow"
      ? {
          border: "border-yellow-500/40",
          bg: "bg-yellow-500/10",
          hover: "hover:bg-yellow-500/20",
          text: "text-yellow-400",
          ring: "ring-yellow-500/30",
          progress: "bg-yellow-400",
        }
      : {
          border: "border-primary/40",
          bg: "bg-primary/10",
          hover: "hover:bg-primary/20",
          text: "text-primary",
          ring: "ring-primary/30",
          progress: "bg-primary",
        };

  const isYouTube = value.includes("youtube.com") || value.includes("youtu.be");
  const isInternal = value.startsWith("/api/media/");
  const hasVideo = Boolean(value);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setUploading(true);
    setProgress(0);

    const formData = new FormData();
    formData.append("video", file);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/admin/upload-video");
    xhr.setRequestHeader("x-admin-token", token);

    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable) {
        setProgress(Math.round((ev.loaded / ev.total) * 100));
      }
    };

    xhr.onload = () => {
      setUploading(false);
      if (xhr.status === 200) {
        try {
          const data = JSON.parse(xhr.responseText);
          if (data.url) {
            onChange(data.url);
            setProgress(100);
          } else {
            setError(data.error ?? "No se pudo subir el video");
          }
        } catch {
          setError("Respuesta inesperada del servidor");
        }
      } else {
        try {
          const data = JSON.parse(xhr.responseText);
          setError(data.error ?? `Error ${xhr.status}`);
        } catch {
          setError(`Error al subir (código ${xhr.status})`);
        }
      }
    };

    xhr.onerror = () => {
      setUploading(false);
      setError("Error de conexión al subir");
    };

    xhr.send(formData);
    if (inputRef.current) inputRef.current.value = "";
  }

  function handleClear() {
    onChange("");
    setProgress(0);
    setError(null);
  }

  return (
    <div className="space-y-2">
      {label && (
        <p className={`text-[10px] uppercase tracking-widest font-bold ${accent.text}`}>{label}</p>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="video/*"
        className="hidden"
        onChange={handleFileChange}
      />

      {!hasVideo && !uploading && (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className={`w-full flex flex-col items-center justify-center gap-3 py-8 rounded-2xl border-2 border-dashed ${accent.border} ${accent.bg} ${accent.hover} transition-all cursor-pointer active:scale-95`}
        >
          <div className={`w-14 h-14 rounded-2xl ${accent.bg} border ${accent.border} flex items-center justify-center`}>
            <Upload className={`w-7 h-7 ${accent.text}`} />
          </div>
          <div className="text-center">
            <p className={`font-bold text-sm ${accent.text}`}>Seleccionar desde galería</p>
            <p className="text-xs text-zinc-500 mt-1">Toca aquí para elegir un video de tu teléfono</p>
            <p className="text-[10px] text-zinc-600 mt-0.5 font-mono">MP4 · MOV · AVI · hasta 200 MB</p>
          </div>
        </button>
      )}

      {uploading && (
        <div className={`w-full flex flex-col items-center gap-3 py-8 rounded-2xl border ${accent.border} ${accent.bg}`}>
          <Loader2 className={`w-8 h-8 animate-spin ${accent.text}`} />
          <div className="w-full px-6 space-y-1.5">
            <div className="flex justify-between items-center">
              <p className={`text-xs font-bold ${accent.text}`}>Subiendo video...</p>
              <p className={`text-xs font-mono font-bold ${accent.text}`}>{progress}%</p>
            </div>
            <div className="w-full bg-black/40 rounded-full h-2 overflow-hidden">
              <div
                className={`h-2 rounded-full ${accent.progress} transition-all duration-200`}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
          <p className="text-[10px] text-zinc-500 font-mono">No cierres esta página</p>
        </div>
      )}

      {hasVideo && !uploading && (
        <div className={`rounded-2xl border ${accent.border} ${accent.bg} overflow-hidden`}>
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className={`text-[10px] font-black uppercase tracking-widest ${accent.text}`}>
                Video listo
              </span>
            </div>
            <button
              type="button"
              onClick={handleClear}
              className="text-zinc-500 hover:text-red-400 transition-colors"
              title="Eliminar video"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {isInternal && (
            <video
              src={value}
              controls
              muted
              playsInline
              className="w-full"
              style={{ maxHeight: 200, display: "block", background: "#000" }}
            />
          )}

          {isYouTube && (
            <div className="flex items-center gap-3 px-4 py-3">
              <PlayCircle className={`w-5 h-5 ${accent.text} shrink-0`} />
              <p className="text-xs font-mono text-zinc-300 truncate flex-1">{value}</p>
            </div>
          )}

          {!isInternal && !isYouTube && (
            <div className="flex items-center gap-3 px-4 py-3">
              <LinkIcon className={`w-4 h-4 ${accent.text} shrink-0`} />
              <p className="text-xs font-mono text-zinc-300 truncate flex-1">{value}</p>
            </div>
          )}

          <div className="px-4 pb-3">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className={`text-[10px] font-bold ${accent.text} hover:underline flex items-center gap-1`}
            >
              <Upload className="w-3 h-3" /> Cambiar video
            </button>
          </div>
        </div>
      )}

      {error && (
        <p className="text-xs text-red-400 font-mono bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
          ⚠ {error}
        </p>
      )}

      <div className="flex items-center gap-2">
        <div className="flex-1 h-px bg-white/5" />
        <button
          type="button"
          onClick={() => setShowUrl(v => !v)}
          className="text-[10px] font-mono text-zinc-600 hover:text-zinc-400 transition-colors flex items-center gap-1"
        >
          <LinkIcon className="w-2.5 h-2.5" />
          {showUrl ? "Ocultar URL" : "Pegar link YouTube / URL"}
        </button>
        <div className="flex-1 h-px bg-white/5" />
      </div>

      {showUrl && (
        <input
          type="url"
          placeholder={placeholder}
          value={value}
          onChange={e => onChange(e.target.value)}
          className="w-full bg-black/60 border border-white/10 text-white rounded-xl px-3 py-2.5 text-xs font-mono focus:outline-none focus:border-primary placeholder:text-zinc-600"
        />
      )}
    </div>
  );
}
