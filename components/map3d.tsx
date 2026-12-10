"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useRef, useState } from "react";
import type { Map as MLMap, Marker, Popup } from "maplibre-gl";
import { Box, Layers2, LocateFixed } from "lucide-react";
import { provinces, type ProvinceState } from "@/lib/mock";
import { ProvinceMap, cx } from "./ui";

/** Peta 3D enam provinsi bertema gelap (tetap gelap di tema terang): ekstrusi provinsi menurut status.
 *  Jatuh ke peta skematik SVG bila peta dasar tidak terjangkau (mis. jaringan LAN tanpa internet). */

type ProvData = Record<string, { state: ProvinceState; indicator: string }>;

const STYLE = "https://tiles.openfreemap.org/styles/dark";

const COLORS: Record<ProvinceState, string> = { NORMAL: "#2DD4BF", TERTEKAN: "#FBBF24", KRITIS: "#F43F5E", TANPA_DATA: "#64748B" };
const HEIGHT: Record<ProvinceState, number> = { NORMAL: 28000, TERTEKAN: 56000, KRITIS: 92000, TANPA_DATA: 4000 };
const LABEL: Record<ProvinceState, string> = { NORMAL: "Normal", TERTEKAN: "Tertekan", KRITIS: "Kritis", TANPA_DATA: "Tanpa data" };

const ANCHOR: Record<string, [number, number]> = {
  pbd: [131.75, -1.15],
  pb: [133.6, -2.55],
  pt: [136.4, -3.9],
  p: [139.4, -2.55],
  pp: [139.6, -4.35],
  ps: [139.7, -7.15],
};

const HOME = { center: [136.9, -4.6] as [number, number], zoom: 4.95, pitch: 50, bearing: -8 };
/** Zoom menyesuaikan lebar wadah supaya seluruh Tanah Papua masuk bingkai (kartu 724px → 4.5) */
const homeCam = (m: MLMap) => ({ ...HOME, zoom: Math.min(6.2, Math.max(3.6, HOME.zoom + Math.log2(m.getContainer().clientWidth / 724))) });

function matchExpr(data: ProvData, pick: (s: ProvinceState) => string | number) {
  const m: unknown[] = ["match", ["get", "prov"]];
  for (const [id, v] of Object.entries(data)) m.push(id, pick(v.state));
  m.push(typeof pick("NORMAL") === "number" ? 0 : "#999");
  return m;
}

export function ProvinceMap3D({
  data,
  className,
  big = false,
  onSelect,
  selected,
}: {
  data: ProvData;
  className?: string;
  big?: boolean;
  onSelect?: (id: string) => void;
  selected?: string | null;
}) {
  const box = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MLMap | null>(null);
  const markers = useRef<Record<string, { m: Marker; el: HTMLElement }>>({});
  const dataRef = useRef(data);
  const selectRef = useRef(onSelect);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [failMsg, setFailMsg] = useState("");
  const [is3d, setIs3d] = useState(true);

  useEffect(() => {
    dataRef.current = data;
    selectRef.current = onSelect;
  });

  // Inisialisasi
  useEffect(() => {
    let cancelled = false;
    let styled = false;
    // Cadangan hanya bila gaya peta dasar sama sekali tidak termuat (mis. luring)
    const giveUp = setTimeout(() => !cancelled && !styled && setFailed(true), 15000);

    import("maplibre-gl").then((ml) => {
      if (cancelled || !box.current) return;
      ml.setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");
      const m = new ml.Map({
        container: box.current,
        style: STYLE,
        center: HOME.center,
        zoom: 3.6,
        pitch: 0,
        bearing: 0,
        maxPitch: 75,
        attributionControl: { compact: true, customAttribution: "Batas wilayah: geoBoundaries (CC BY 4.0) · Data indikator fiktif" },
        // scroll mouse langsung memperbesar/memperkecil peta
        scrollZoom: true,
        // di layar sentuh: satu jari menggulir halaman, dua jari menggeser peta
        cooperativeGestures: !big && window.matchMedia("(pointer: coarse)").matches,
        locale: { "CooperativeGesturesHandler.MobileHelpText": "Gunakan dua jari untuk menggeser peta" },
      });
      mapRef.current = m;
      if (!big) m.addControl(new ml.NavigationControl({ visualizePitch: true, showZoom: true }), "bottom-right");

      m.on("error", (e) => {
        console.warn("[peta]", e.error?.message ?? e);
        if (!m.isStyleLoaded() && String(e.error?.message ?? "").match(/style|fetch|Failed/i)) setFailed(true);
      });

      // "style.load" — tidak menunggu seluruh tile (event "load" bisa sangat lambat di GPU lemah)
      m.once("style.load", () => {
        styled = true;
        const map = m;
        const firstSymbol = map.getStyle().layers.find((l) => l.type === "symbol")?.id;

        map.addSource("prov", { type: "geojson", data: "/geo/papua.geojson", promoteId: "name" });
        const c = COLORS;
        map.addLayer(
          {
            id: "prov-fill",
            type: "fill",
            source: "prov",
            paint: {
              "fill-color": matchExpr(dataRef.current, (s) => c[s]) as never,
              "fill-opacity": 0.3,
            },
          },
          firstSymbol,
        );
        map.addLayer({
          id: "prov-ext",
          type: "fill-extrusion",
          source: "prov",
          paint: {
            "fill-extrusion-color": matchExpr(dataRef.current, (s) => c[s]) as never,
            "fill-extrusion-height": matchExpr(dataRef.current, (s) => HEIGHT[s]) as never,
            "fill-extrusion-height-transition": { duration: 900, delay: 0 },
            "fill-extrusion-color-transition": { duration: 500, delay: 0 },
            "fill-extrusion-base": 0,
            "fill-extrusion-opacity": 0.72,
            "fill-extrusion-vertical-gradient": true,
          },
        });

        // Label provinsi (penanda HTML: nama + status dengan teks, bukan warna saja)
        for (const p of provinces) {
          const el = document.createElement("button");
          el.type = "button";
          el.className = "map-label";
          el.onclick = () => selectRef.current?.(p.id);
          const mk = new ml.Marker({ element: el, anchor: "bottom" }).setLngLat(ANCHOR[p.id]).addTo(map);
          markers.current[p.id] = { m: mk, el };
        }
        paintLabels(dataRef.current, big, null);

        // Tooltip saat hover
        let popup: Popup | null = null;
        map.on("mousemove", "prov-ext", (e) => {
          if (!map) return;
          map.getCanvas().style.cursor = "pointer";
          const f = e.features?.[0];
          const id = f?.properties?.prov as string | undefined;
          if (!id) return;
          const meta = provinces.find((x) => x.id === id)!;
          const d = dataRef.current[id];
          popup ??= new ml.Popup({ closeButton: false, closeOnClick: false, offset: 12, maxWidth: "260px" });
          popup!
            .setLngLat(e.lngLat)
            .setHTML(
              `<div style="font-size:13px;line-height:18px"><strong>${meta.name}</strong><br/><span style="color:${c[d.state]};font-weight:600">${LABEL[d.state]}</span> · ${d.indicator}<br/><span style="color:var(--muted);font-size:11px">Kab. ${f?.properties?.name}</span></div>`,
            )
            .addTo(map);
        });
        map.on("mouseleave", "prov-ext", () => {
          if (!map) return;
          map.getCanvas().style.cursor = "";
          popup?.remove();
        });
        map.on("click", "prov-ext", (e) => {
          const id = e.features?.[0]?.properties?.prov as string | undefined;
          if (id) selectRef.current?.(id);
        });

        setReady(true);
        box.current?.querySelector(".maplibregl-ctrl-attrib")?.classList.remove("maplibregl-compact-show");
        map.easeTo({ ...homeCam(map), duration: 2400, easing: (t) => 1 - Math.pow(1 - t, 3) });
      });
    }).catch((err) => {
      console.error("[peta]", err);
      if (!cancelled) { setFailMsg(String(err?.message ?? err)); setFailed(true); }
    });

    return () => {
      cancelled = true;
      clearTimeout(giveUp);
      markers.current = {};
      mapRef.current?.remove();
      mapRef.current = null;
      setReady(false);
    };
  }, [big]);

  function paintLabels(d: ProvData, isBig: boolean, sel: string | null | undefined) {
    for (const p of provinces) {
      const entry = markers.current[p.id];
      if (!entry) continue;
      const s = d[p.id]?.state ?? "TANPA_DATA";
      const col = COLORS[s];
      const narrow = (box.current?.clientWidth ?? 999) < 520;
      entry.el.setAttribute("aria-label", `${p.name}: ${LABEL[s]}`);
      entry.el.style.cssText = [
        "display:inline-flex;align-items:center;gap:6px;white-space:nowrap;cursor:pointer",
        `padding:${isBig && !narrow ? "6px 14px" : narrow ? "2px 7px" : "3px 10px"};border-radius:9999px`,
        `font:${narrow ? "500 11px/14px" : isBig ? "500 18px/24px" : "500 12px/16px"} var(--font-sans)`,
        "background:var(--glass);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)",
        `box-shadow:0 4px 16px rgba(0,0,0,.12), inset 0 0 0 ${sel === p.id ? 2 : 1}px ${sel === p.id ? col : "var(--glass-line)"}`,
        "color:var(--ink);transition:box-shadow .2s, transform .2s",
        sel === p.id ? "transform:translateY(-3px)" : "",
      ].join(";");
      entry.el.innerHTML = `<span style="width:8px;height:8px;border-radius:9999px;background:${col};flex:none"></span>${narrow ? p.name.replace("Papua Barat Daya", "PBD").replace("Papua ", "P. ") : p.name} · <b style="color:${col};font-weight:600">${LABEL[s]}</b>`;
    }
  }

  // Perbarui warna, tinggi, dan label saat data (tab) berubah
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    const c = COLORS;
    map.setPaintProperty("prov-ext", "fill-extrusion-color", matchExpr(data, (s) => c[s]) as never);
    map.setPaintProperty("prov-ext", "fill-extrusion-height", matchExpr(data, (s) => HEIGHT[s]) as never);
    map.setPaintProperty("prov-fill", "fill-color", matchExpr(data, (s) => c[s]) as never);
    paintLabels(data, big, selected);
  }, [data, ready, big, selected]);

  // Terbang ke provinsi terpilih; kembali ke tampilan awal saat pilihan dilepas
  const prevSel = useRef<string | null | undefined>(null);
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    if (selected && ANCHOR[selected]) map.flyTo({ center: ANCHOR[selected], zoom: homeCam(map).zoom + 1.3, pitch: 60, duration: 1600, essential: true });
    else if (prevSel.current) map.easeTo({ ...homeCam(map), duration: 1200 });
    prevSel.current = selected;
  }, [selected, ready]);

  const toggle3d = () => {
    const map = mapRef.current;
    if (!map) return;
    const next = !is3d;
    setIs3d(next);
    map.setLayoutProperty("prov-ext", "visibility", next ? "visible" : "none");
    map.setPaintProperty("prov-fill", "fill-opacity", next ? 0.3 : 0.55);
    map.easeTo({ pitch: next ? HOME.pitch : 0, bearing: next ? HOME.bearing : 0, duration: 900 });
  };
  const reset = () => mapRef.current && mapRef.current.easeTo({ ...homeCam(mapRef.current), duration: 1200 });

  if (failed) {
    return (
      <div className={cx("dark flex flex-col justify-center rounded-nested bg-canvas text-ink", className)}>
        <ProvinceMap data={provinces.map((p) => ({ ...p, state: data[p.id]?.state ?? p.state }))} scale={big ? 1.4 : 1.25} />
        <p className="text-center text-tiny text-muted">Peta dasar tidak terjangkau — menampilkan peta skematik.{failMsg && ` (${failMsg})`}</p>
      </div>
    );
  }

  return (
    <div className={cx("dark relative overflow-hidden rounded-nested bg-nested text-ink", className)}>
      <div ref={box} className="absolute inset-0 h-full w-full" />
      {!ready && <div className="skeleton absolute inset-0" aria-label="Memuat peta" />}
      {!big && ready && (
        <div className="absolute top-2 left-2 flex flex-wrap gap-1.5 sm:top-3 sm:left-3">
          <button type="button" onClick={toggle3d} className="glass focus-ring press inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-label font-medium text-ink">
            {is3d ? <Layers2 className="size-3.5" strokeWidth={1.75} aria-hidden /> : <Box className="size-3.5" strokeWidth={1.75} aria-hidden />}
            {is3d ? "Tampilan 2D" : "Tampilan 3D"}
          </button>
          <button type="button" onClick={reset} className="glass focus-ring press inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-label font-medium text-ink">
            <LocateFixed className="size-3.5" strokeWidth={1.75} aria-hidden /> Atur ulang
          </button>
        </div>
      )}
    </div>
  );
}
