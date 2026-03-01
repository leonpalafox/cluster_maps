import dynamic from "next/dynamic";

// MapView uses browser APIs (maplibre-gl, pmtiles) — must be client-only
const MapView = dynamic(() => import("@/components/Map"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-screen flex items-center justify-center bg-slate-900">
      <div className="text-center space-y-4">
        {/* Animated pulse ring */}
        <div className="relative w-16 h-16 mx-auto">
          <div className="absolute inset-0 rounded-full border-2 border-teal-400/30 animate-ping" />
          <div className="absolute inset-2 rounded-full border-2 border-teal-400/60 animate-pulse" />
          <div className="absolute inset-4 rounded-full bg-teal-400/20" />
        </div>
        <div>
          <p
            className="text-white font-display text-lg"
            style={{ fontFamily: "'DM Serif Display', Georgia, serif" }}
          >
            Mapa de Marginación
          </p>
          <p
            className="text-slate-400 text-sm mt-1"
            style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}
          >
            Cargando mapa…
          </p>
        </div>
      </div>
    </div>
  ),
});

export default function Home() {
  return <MapView />;
}
