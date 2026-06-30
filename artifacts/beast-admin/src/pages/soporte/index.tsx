import { useState, useEffect, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { ModPhotosCard } from "@/components/mod-photos-card";
import { VideoUploadField } from "@/components/video-upload-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Smartphone, LogOut, Plus, X, Save, Loader2, Upload,
  PlayCircle, Package, Image as ImageIcon, Trash2, Shield,
} from "lucide-react";

const ALL_IPHONE_MODELS = [
  "iPhone 6","iPhone 6 Plus","iPhone 6s","iPhone 6s Plus",
  "iPhone 7","iPhone 7 Plus","iPhone 8","iPhone 8 Plus",
  "iPhone X","iPhone XS","iPhone XS Max","iPhone XR",
  "iPhone 11","iPhone 11 Pro","iPhone 11 Pro Max",
  "iPhone 12 mini","iPhone 12","iPhone 12 Pro","iPhone 12 Pro Max",
  "iPhone 13 mini","iPhone 13","iPhone 13 Pro","iPhone 13 Pro Max",
  "iPhone 14","iPhone 14 Plus","iPhone 14 Pro","iPhone 14 Pro Max",
  "iPhone 15","iPhone 15 Plus","iPhone 15 Pro","iPhone 15 Pro Max",
  "iPhone 16","iPhone 16 Plus","iPhone 16 Pro","iPhone 16 Pro Max",
  "iPhone 17","iPhone 17 Plus","iPhone 17 Pro","iPhone 17 Pro Max",
];

const CATALOGS = [
  { value: "packs_famosos", label: "Packs de Famosos" },
  { value: "xit_android",   label: "Xit Android" },
  { value: "xit_iphone",    label: "Xit iPhone" },
  { value: "proxy",         label: "Proxy" },
  { value: "optimizacion",  label: "Optimización" },
  { value: "proyectos_beast", label: "Proyectos Beast" },
  { value: "hud_famosos",   label: "HUD de Famosos" },
  { value: "vip",           label: "VIP (solo miembros)" },
];

function SoporteLogin({ onLogin }: { onLogin: (token: string) => void }) {
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/soporte/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const data = await res.json();
      if (!res.ok) { setErr(data.error ?? "Error de autenticación"); return; }
      toast({ title: "Acceso concedido", description: "Bienvenido al panel de soporte." });
      onLogin(data.token);
    } catch {
      setErr("Error de conexión");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#05030f] p-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-green-500/20 border border-green-500/40 flex items-center justify-center mx-auto shadow-[0_0_30px_rgba(34,197,94,0.3)]">
            <Shield className="w-7 h-7 text-green-400" />
          </div>
          <h1 className="text-2xl font-display font-black uppercase tracking-widest text-white">Soporte</h1>
          <p className="text-xs text-zinc-500 font-mono">Panel de gestión de contenido</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <Input
            type="password"
            value={token}
            onChange={e => setToken(e.target.value)}
            placeholder="Token de acceso"
            className="bg-black/60 border-green-500/30 text-white placeholder:text-zinc-600 font-mono focus:border-green-500"
            autoComplete="current-password"
          />
          {err && <p className="text-xs text-red-400 font-mono text-center">{err}</p>}
          <Button
            type="submit"
            disabled={!token || loading}
            className="w-full bg-green-600 hover:bg-green-500 text-white font-display font-black uppercase tracking-widest"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Entrar"}
          </Button>
        </form>
      </div>
    </div>
  );
}

type Tab = "modificacion" | "hud" | "descargas";

function SoporteDashboard({ token, onLogout }: { token: string; onLogout: () => void }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<Tab>("modificacion");

  const [androidModels, setAndroidModels] = useState<string[]>([]);
  const [newAndroidModel, setNewAndroidModel] = useState("");
  const [modPhotos, setModPhotos] = useState<Record<string, string[]>>({});
  const [modVideos, setModVideos] = useState<Record<string, string[]>>({});
  const [modVideoModel, setModVideoModel] = useState<string>(ALL_IPHONE_MODELS[0]);

  const [hudItems, setHudItems] = useState<{ nombre: string; imageUrl: string; hudCode: string; qrUrl: string }[]>([]);
  const [hudForm, setHudForm] = useState({ nombre: "", imageUrl: "", hudCode: "", qrUrl: "" });
  const [hudUploading, setHudUploading] = useState(false);

  const [downloads, setDownloads] = useState<any[]>([]);
  const [dlForm, setDlForm] = useState({ title: "", description: "", fileUrl: "", fileUrl2: "", imageUrl: "", catalog: "packs_famosos", tier: "all" });
  const [dlImage, setDlImage] = useState("");
  const [dlCreating, setDlCreating] = useState(false);
  const [dlDeleting, setDlDeleting] = useState<number | null>(null);

  const saveSetting = useCallback(async (key: string, value: string) => {
    await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-token": token },
      body: JSON.stringify({ key, value }),
    });
  }, [token]);

  useQuery({
    queryKey: ["settings", "android_models"],
    queryFn: async () => { const r = await fetch("/api/settings/android_models"); return r.json(); },
    onSuccess: (d: any) => { if (d?.value) { try { const p = JSON.parse(d.value); if (Array.isArray(p)) setAndroidModels(p); } catch {} } },
  } as any);

  const { data: modPhotosQ } = useQuery({
    queryKey: ["settings", "modificacion_photos"],
    queryFn: async () => { const r = await fetch("/api/settings/modificacion_photos"); return r.json(); },
    staleTime: Infinity,
  });
  useEffect(() => {
    if (modPhotosQ?.value) { try { const p = JSON.parse(modPhotosQ.value); if (typeof p === "object" && !Array.isArray(p)) setModPhotos(p); } catch {} }
  }, [modPhotosQ]);

  const { data: modVideosQ } = useQuery({
    queryKey: ["settings", "modificacion_videos"],
    queryFn: async () => { const r = await fetch("/api/settings/modificacion_videos"); return r.json(); },
    staleTime: Infinity,
  });
  useEffect(() => {
    if (modVideosQ?.value) { try { const p = JSON.parse(modVideosQ.value); if (typeof p === "object" && !Array.isArray(p)) setModVideos(p); } catch {} }
  }, [modVideosQ]);

  useQuery({
    queryKey: ["settings", "hud_famosos"],
    queryFn: async () => { const r = await fetch("/api/settings/hud_famosos"); return r.json(); },
    onSuccess: (d: any) => { if (d?.value) { try { setHudItems(JSON.parse(d.value)); } catch {} } },
  } as any);

  const { data: dlData } = useQuery({
    queryKey: ["downloads", "all-soporte"],
    queryFn: async () => { const r = await fetch("/api/downloads"); return r.json() as Promise<any[]>; },
  });
  useEffect(() => { if (Array.isArray(dlData)) setDownloads(dlData); }, [dlData]);

  const allModels = [...ALL_IPHONE_MODELS, ...androidModels];

  function uploadImage(onDone: (url: string) => void) {
    const input = document.createElement("input");
    input.type = "file"; input.accept = "image/*"; input.style.display = "none";
    document.body.appendChild(input);
    input.onchange = async () => {
      const file = input.files?.[0]; document.body.removeChild(input);
      if (!file) return;
      const fd = new FormData(); fd.append("image", file);
      const res = await fetch("/api/admin/upload", { method: "POST", headers: { "x-admin-token": token }, body: fd });
      const data = await res.json();
      if (data.url) onDone(data.url);
      else toast({ title: "Error al subir imagen", variant: "destructive" });
    };
    input.click();
  }

  const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "modificacion", label: "Modificación", icon: <Smartphone className="w-4 h-4" /> },
    { id: "hud",          label: "HUD",          icon: <Shield className="w-4 h-4" /> },
    { id: "descargas",    label: "Descargas",     icon: <Package className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#05030f] text-white">
      <header className="sticky top-0 z-50 border-b border-white/5 bg-[#05030f]/90 backdrop-blur-xl px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-green-500/20 border border-green-500/40 flex items-center justify-center">
            <Shield className="w-4 h-4 text-green-400" />
          </div>
          <div>
            <p className="text-xs font-black uppercase tracking-widest text-white">Panel de Soporte</p>
            <p className="text-[10px] text-zinc-500 font-mono">Beast Sensi</p>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-zinc-400 hover:text-red-400 hover:bg-red-500/10 transition-colors font-mono"
        >
          <LogOut className="w-3.5 h-3.5" />
          Salir
        </button>
      </header>

      <div className="flex gap-1 px-4 pt-4 border-b border-white/5 overflow-x-auto">
        {TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold uppercase tracking-widest whitespace-nowrap transition-all border-b-2 -mb-px ${
              activeTab === t.id
                ? "border-green-500 text-green-400"
                : "border-transparent text-zinc-500 hover:text-zinc-300"
            }`}
          >
            {t.icon}{t.label}
          </button>
        ))}
      </div>

      <div className="p-4 max-w-4xl mx-auto space-y-8 pb-20">

        {activeTab === "modificacion" && (
          <>
            <Card className="bg-[rgba(255,255,255,0.02)] border border-green-500/20">
              <CardHeader>
                <CardTitle className="font-display uppercase tracking-wider text-lg flex items-center gap-2 text-white">
                  <Smartphone className="w-5 h-5 text-green-400" />
                  Modelos Android
                  <span className="ml-auto text-[10px] font-mono text-green-400 font-normal normal-case">{androidModels.length} modelos</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    value={newAndroidModel}
                    onChange={e => setNewAndroidModel(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === "Enter" && newAndroidModel.trim()) {
                        const name = newAndroidModel.trim();
                        if (androidModels.includes(name)) return;
                        const updated = [...androidModels, name];
                        setAndroidModels(updated);
                        setNewAndroidModel("");
                        saveSetting("android_models", JSON.stringify(updated));
                        toast({ title: "Modelo agregado", description: name });
                      }
                    }}
                    placeholder="Ej: Samsung Galaxy S24, Xiaomi Redmi Note 13..."
                    className="bg-black/60 border-green-500/30 text-white placeholder:text-zinc-600 font-mono text-sm"
                  />
                  <Button
                    onClick={() => {
                      const name = newAndroidModel.trim();
                      if (!name || androidModels.includes(name)) return;
                      const updated = [...androidModels, name];
                      setAndroidModels(updated);
                      setNewAndroidModel("");
                      saveSetting("android_models", JSON.stringify(updated));
                      toast({ title: "Modelo agregado", description: name });
                    }}
                    className="bg-green-600 hover:bg-green-500 text-white shrink-0"
                    disabled={!newAndroidModel.trim()}
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                {androidModels.length > 0 && (
                  <div className="flex flex-wrap gap-2 p-3 rounded-xl border border-green-500/10 bg-black/30">
                    {androidModels.map((m, i) => (
                      <div key={m} className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-500/10 border border-green-500/30 text-green-300 text-xs font-mono">
                        {m}
                        <button onClick={() => {
                          const updated = androidModels.filter((_, j) => j !== i);
                          setAndroidModels(updated);
                          saveSetting("android_models", JSON.stringify(updated));
                          toast({ title: "Modelo eliminado", description: m });
                        }} className="text-green-400/60 hover:text-red-400 transition-colors ml-0.5">
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <ModPhotosCard
              token={token}
              modPhotos={modPhotos}
              setModPhotos={setModPhotos}
              allModels={allModels}
            />

            <Card className="bg-[rgba(255,255,255,0.02)] border border-primary/20">
              <CardHeader>
                <CardTitle className="font-display uppercase tracking-wider text-lg flex items-center gap-2 text-white">
                  <PlayCircle className="w-5 h-5 text-primary" />
                  Videos por Modelo
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase tracking-widest text-zinc-400 font-bold">Modelo</label>
                  <select
                    value={modVideoModel}
                    onChange={e => setModVideoModel(e.target.value)}
                    className="w-full bg-black/60 border border-primary/30 text-white rounded-lg px-3 py-2.5 text-sm font-mono focus:outline-none focus:border-primary"
                  >
                    <optgroup label="iPhone" className="bg-zinc-900">
                      {ALL_IPHONE_MODELS.map(m => <option key={m} value={m} className="bg-zinc-900">{m}</option>)}
                    </optgroup>
                    {androidModels.length > 0 && (
                      <optgroup label="Android" className="bg-zinc-900">
                        {androidModels.map(m => <option key={m} value={m} className="bg-zinc-900">{m}</option>)}
                      </optgroup>
                    )}
                  </select>
                </div>
                <div className="space-y-3 p-4 rounded-xl border border-primary/10 bg-black/30">
                  <p className="text-[10px] font-mono uppercase tracking-widest text-zinc-500">Videos para <span className="text-primary font-bold">{modVideoModel}</span></p>
                  {Array.from({ length: 5 }, (_, i) => (
                    <div key={i} className="space-y-1">
                      <p className="text-[10px] font-mono text-zinc-600">Video {i + 1}</p>
                      <VideoUploadField
                        value={(modVideos[modVideoModel] ?? [])[i] ?? ""}
                        onChange={url => {
                          const current = [...(modVideos[modVideoModel] ?? Array(5).fill(""))];
                          current[i] = url;
                          setModVideos(prev => ({ ...prev, [modVideoModel]: current }));
                        }}
                        token={token}
                        accentColor="primary"
                        placeholder={`Video ${i + 1}...`}
                      />
                    </div>
                  ))}
                </div>
                <Button
                  onClick={async () => {
                    await saveSetting("modificacion_videos", JSON.stringify(modVideos));
                    toast({ title: "Videos guardados", description: `Videos de ${modVideoModel} actualizados.` });
                  }}
                  className="w-full bg-gradient-to-r from-primary to-purple-600 hover:from-purple-500 hover:to-primary font-display font-bold tracking-widest border-0 text-white"
                >
                  <Save className="w-4 h-4 mr-2" />
                  Guardar videos de {modVideoModel}
                </Button>
              </CardContent>
            </Card>
          </>
        )}

        {activeTab === "hud" && (
          <Card className="bg-[rgba(255,255,255,0.02)] border border-primary/20">
            <CardHeader>
              <CardTitle className="font-display uppercase tracking-wider text-lg flex items-center gap-2 text-white">
                <Shield className="w-5 h-5 text-primary" />
                HUD de Famosos
                <span className="ml-auto text-[10px] font-mono text-primary font-normal normal-case">{hudItems.length} items</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 rounded-xl border border-primary/10 bg-black/30 space-y-3">
                <p className="text-[10px] font-mono uppercase tracking-widest text-zinc-500">Agregar HUD</p>
                <Input value={hudForm.nombre} onChange={e => setHudForm(f => ({ ...f, nombre: e.target.value }))} placeholder="Nombre del famoso" className="bg-black/60 border-primary/30 text-white placeholder:text-zinc-600 font-mono text-sm" />
                <Input value={hudForm.hudCode} onChange={e => setHudForm(f => ({ ...f, hudCode: e.target.value }))} placeholder="Código HUD" className="bg-black/60 border-primary/30 text-white placeholder:text-zinc-600 font-mono text-sm" />
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[10px] text-zinc-500 uppercase tracking-widest">Imagen</label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => uploadImage(url => setHudForm(f => ({ ...f, imageUrl: url })))}
                        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-primary/20 border border-primary/40 text-primary hover:bg-primary/30 text-xs font-bold transition-colors shrink-0"
                      >
                        <Upload className="w-3 h-3" />Subir
                      </button>
                      {hudForm.imageUrl && <img src={hudForm.imageUrl} alt="" className="w-8 h-8 rounded object-cover border border-primary/30" />}
                    </div>
                    <Input value={hudForm.imageUrl} onChange={e => setHudForm(f => ({ ...f, imageUrl: e.target.value }))} placeholder="o pega URL..." className="bg-black/60 border-primary/30 text-white placeholder:text-zinc-600 font-mono text-xs" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-zinc-500 uppercase tracking-widest">QR Code (opcional)</label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => uploadImage(url => setHudForm(f => ({ ...f, qrUrl: url })))}
                        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-primary/20 border border-primary/40 text-primary hover:bg-primary/30 text-xs font-bold transition-colors shrink-0"
                      >
                        <Upload className="w-3 h-3" />Subir
                      </button>
                      {hudForm.qrUrl && <img src={hudForm.qrUrl} alt="" className="w-8 h-8 rounded object-cover border border-primary/30" />}
                    </div>
                    <Input value={hudForm.qrUrl} onChange={e => setHudForm(f => ({ ...f, qrUrl: e.target.value }))} placeholder="o pega URL..." className="bg-black/60 border-primary/30 text-white placeholder:text-zinc-600 font-mono text-xs" />
                  </div>
                </div>
                <Button
                  disabled={!hudForm.nombre || hudUploading}
                  onClick={async () => {
                    if (!hudForm.nombre) return;
                    setHudUploading(true);
                    const updated = [...hudItems, { ...hudForm }];
                    setHudItems(updated);
                    setHudForm({ nombre: "", imageUrl: "", hudCode: "", qrUrl: "" });
                    await saveSetting("hud_famosos", JSON.stringify(updated));
                    toast({ title: "HUD agregado", description: hudForm.nombre });
                    setHudUploading(false);
                  }}
                  className="w-full bg-gradient-to-r from-primary to-purple-600 text-white font-bold border-0"
                >
                  {hudUploading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
                  Agregar HUD
                </Button>
              </div>

              <div className="space-y-2">
                {hudItems.map((item, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-xl border border-white/5 bg-black/30">
                    {item.imageUrl && <img src={item.imageUrl} alt={item.nombre} className="w-10 h-10 rounded-lg object-cover border border-primary/30 shrink-0" onError={e => { (e.target as HTMLImageElement).style.display = "none"; }} />}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-white truncate">{item.nombre}</p>
                      <p className="text-[10px] font-mono text-zinc-500 truncate">{item.hudCode || "Sin código"}</p>
                    </div>
                    <button
                      onClick={async () => {
                        const updated = hudItems.filter((_, j) => j !== i);
                        setHudItems(updated);
                        await saveSetting("hud_famosos", JSON.stringify(updated));
                        toast({ title: "HUD eliminado", description: item.nombre });
                      }}
                      className="text-zinc-600 hover:text-red-400 transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                {hudItems.length === 0 && <p className="text-center text-zinc-600 text-sm font-mono py-4">No hay HUDs aún. Agrega el primero arriba.</p>}
              </div>
            </CardContent>
          </Card>
        )}

        {activeTab === "descargas" && (
          <Card className="bg-[rgba(255,255,255,0.02)] border border-primary/20">
            <CardHeader>
              <CardTitle className="font-display uppercase tracking-wider text-lg flex items-center gap-2 text-white">
                <Package className="w-5 h-5 text-primary" />
                Descargas &amp; Packs
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 rounded-xl border border-primary/10 bg-black/30 space-y-3">
                <p className="text-[10px] font-mono uppercase tracking-widest text-zinc-500">Nuevo item</p>
                <Input value={dlForm.title} onChange={e => setDlForm(f => ({ ...f, title: e.target.value }))} placeholder="Título (requerido)" className="bg-black/60 border-primary/30 text-white placeholder:text-zinc-600 font-mono text-sm" />
                <Input value={dlForm.description} onChange={e => setDlForm(f => ({ ...f, description: e.target.value }))} placeholder="Descripción" className="bg-black/60 border-primary/30 text-white placeholder:text-zinc-600 font-mono text-sm" />
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[10px] text-zinc-500 uppercase tracking-widest">Catálogo</label>
                    <select value={dlForm.catalog} onChange={e => setDlForm(f => ({ ...f, catalog: e.target.value }))} className="w-full bg-black/60 border border-primary/30 text-white rounded-lg px-3 py-2 text-xs font-mono focus:outline-none">
                      {CATALOGS.map(c => <option key={c.value} value={c.value} className="bg-zinc-900">{c.label}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-zinc-500 uppercase tracking-widest">Acceso</label>
                    <select value={dlForm.tier} onChange={e => setDlForm(f => ({ ...f, tier: e.target.value }))} className="w-full bg-black/60 border border-primary/30 text-white rounded-lg px-3 py-2 text-xs font-mono focus:outline-none">
                      <option value="all" className="bg-zinc-900">Todos</option>
                      <option value="free" className="bg-zinc-900">Gratis</option>
                      <option value="vip" className="bg-zinc-900">Solo VIP</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-zinc-500 uppercase tracking-widest">Imagen</label>
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => uploadImage(url => { setDlImage(url); setDlForm(f => ({ ...f, imageUrl: url })); })} className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-primary/20 border border-primary/40 text-primary hover:bg-primary/30 text-xs font-bold transition-colors shrink-0">
                      <Upload className="w-3 h-3" />Subir
                    </button>
                    {dlImage && <img src={dlImage} alt="" className="w-8 h-8 rounded object-cover border border-primary/30" />}
                    <Input value={dlForm.imageUrl} onChange={e => { setDlForm(f => ({ ...f, imageUrl: e.target.value })); setDlImage(e.target.value); }} placeholder="o pega URL..." className="bg-black/60 border-primary/30 text-white placeholder:text-zinc-600 font-mono text-xs" />
                  </div>
                </div>
                <Input value={dlForm.fileUrl} onChange={e => setDlForm(f => ({ ...f, fileUrl: e.target.value }))} placeholder="URL de descarga principal" className="bg-black/60 border-primary/30 text-white placeholder:text-zinc-600 font-mono text-sm" />
                <Input value={dlForm.fileUrl2} onChange={e => setDlForm(f => ({ ...f, fileUrl2: e.target.value }))} placeholder="URL de descarga alternativa (opcional)" className="bg-black/60 border-primary/30 text-white placeholder:text-zinc-600 font-mono text-sm" />
                <Button
                  disabled={!dlForm.title || dlCreating}
                  onClick={async () => {
                    if (!dlForm.title) return;
                    setDlCreating(true);
                    try {
                      const res = await fetch("/api/admin/downloads", {
                        method: "POST",
                        headers: { "Content-Type": "application/json", "x-admin-token": token },
                        body: JSON.stringify({ ...dlForm, category: "pack" }),
                      });
                      const data = await res.json();
                      if (res.ok) {
                        setDownloads(prev => [data, ...prev]);
                        setDlForm({ title: "", description: "", fileUrl: "", fileUrl2: "", imageUrl: "", catalog: "packs_famosos", tier: "all" });
                        setDlImage("");
                        toast({ title: "Descarga creada", description: dlForm.title });
                        queryClient.invalidateQueries({ queryKey: ["downloads"] });
                      } else {
                        toast({ title: "Error", description: data.error, variant: "destructive" });
                      }
                    } finally { setDlCreating(false); }
                  }}
                  className="w-full bg-gradient-to-r from-primary to-purple-600 text-white font-bold border-0"
                >
                  {dlCreating ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
                  Crear descarga
                </Button>
              </div>

              <div className="space-y-2">
                {downloads.map((d) => (
                  <div key={d.id} className="flex items-center gap-3 p-3 rounded-xl border border-white/5 bg-black/30">
                    {d.imageUrl && <img src={d.imageUrl} alt={d.title} className="w-10 h-10 rounded-lg object-cover border border-primary/30 shrink-0" onError={e => { (e.target as HTMLImageElement).style.display = "none"; }} />}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-white truncate">{d.title}</p>
                      <p className="text-[10px] font-mono text-zinc-500">{CATALOGS.find(c => c.value === d.catalog)?.label ?? d.catalog} · {d.tier}</p>
                    </div>
                    <button
                      disabled={dlDeleting === d.id}
                      onClick={async () => {
                        setDlDeleting(d.id);
                        try {
                          await fetch(`/api/admin/downloads/${d.id}`, { method: "DELETE", headers: { "x-admin-token": token } });
                          setDownloads(prev => prev.filter(x => x.id !== d.id));
                          toast({ title: "Eliminado", description: d.title });
                        } finally { setDlDeleting(null); }
                      }}
                      className="text-zinc-600 hover:text-red-400 transition-colors shrink-0"
                    >
                      {dlDeleting === d.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                    </button>
                  </div>
                ))}
                {downloads.length === 0 && <p className="text-center text-zinc-600 text-sm font-mono py-4">No hay descargas aún.</p>}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

export function Soporte() {
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("soporteToken");
    if (stored) setToken(stored);
  }, []);

  const handleLogin = (t: string) => {
    localStorage.setItem("soporteToken", t);
    setToken(t);
  };

  const handleLogout = () => {
    localStorage.removeItem("soporteToken");
    setToken(null);
  };

  if (!token) return <SoporteLogin onLogin={handleLogin} />;
  return <SoporteDashboard token={token} onLogout={handleLogout} />;
}
