// Data contoh fiktif untuk UI (sumber: docs/stitch-prompts.md).
// Nanti diganti read model dari server (src/server/queries) + SSE.

export type ProvinceState = "NORMAL" | "TERTEKAN" | "KRITIS" | "TANPA_DATA";
export type Urgency = "TINGGI" | "SEDANG" | "RENDAH";

export const exercise = {
  code: "LOY-2026-01",
  name: "Papua Strategic–Operational Integrated Wargame",
  round: { no: 2, label: "Babak II", theme: "Tekanan lintas sektor", start: "10.30", end: "12.00" },
  scenarioTime: "10.51",
  realTime: "10.51",
  remaining: "01:09",
};

export const phases = [
  { short: "Pembukaan", long: "Pembukaan", state: "done" },
  { short: "I", long: "Babak I", state: "done" },
  { short: "II", long: "Babak II", state: "active", window: "10.30–12.00" },
  { short: "III", long: "Babak III", state: "todo" },
  { short: "IV", long: "Babak IV", state: "todo" },
  { short: "Selesai", long: "Selesai", state: "todo" },
] as const;

export const iss = {
  value: 52,
  band: "Waspada" as const,
  delta: 6,
  criticalAt: 70,
  components: [
    { label: "Layanan dasar", value: 19, max: 35, trend: "up" },
    { label: "Ketegangan sosial", value: 12, max: 25, trend: "up" },
    { label: "Informasi & hoaks", value: 13, max: 25, trend: "flat" },
    { label: "Tekanan eksternal", value: 8, max: 15, trend: "flat" },
  ] as const,
};

export const provinceLayers = ["Kesehatan", "Pangan", "Konektivitas", "Pendidikan", "Informasi"] as const;

export const provinces: { id: string; name: string; state: ProvinceState }[] = [
  { id: "pbd", name: "Papua Barat Daya", state: "TERTEKAN" },
  { id: "pb", name: "Papua Barat", state: "NORMAL" },
  { id: "pt", name: "Papua Tengah", state: "TERTEKAN" },
  { id: "p", name: "Papua", state: "KRITIS" },
  { id: "pp", name: "Papua Pegunungan", state: "NORMAL" },
  { id: "ps", name: "Papua Selatan", state: "NORMAL" },
];

export type Decision = {
  id: string;
  group: string;
  round: string;
  time: string;
  what: string;
  pic: string | null;
  when: string;
  urgency: Urgency;
  completeness: number;
  domain: string;
  needsDirection?: boolean;
};

export const decisions: Decision[] = [
  { id: "Kep-D-02", group: "D", round: "II", time: "10.58", what: "Posko layanan terpadu", pic: "Dinkes Prov. (sim)", when: "12.00", urgency: "TINGGI", completeness: 86, domain: "Tidak relevan" },
  { id: "Kep-F-03", group: "F", round: "II", time: "10.52", what: "Jalur distribusi alternatif", pic: "Dishub (sim)", when: "13.00", urgency: "SEDANG", completeness: 71, domain: "Tidak relevan" },
  { id: "Kep-C-02", group: "C", round: "II", time: "10.41", what: "Juru bicara tunggal", pic: "Kominfo (sim)", when: "14.00", urgency: "TINGGI", completeness: 64, domain: "Keputusan politik negara", needsDirection: true },
  { id: "Kep-C-04", group: "C", round: "II", time: "10.38", what: "Juru bicara tunggal untuk informasi publik", pic: "Kominfo (sim)", when: "14.00", urgency: "TINGGI", completeness: 86, domain: "Tidak relevan" },
  { id: "Kep-B-03", group: "B", round: "II", time: "10.35", what: "Pengamanan jalur logistik obat", pic: "Polda (sim)", when: "11.30", urgency: "TINGGI", completeness: 79, domain: "Penegakan hukum" },
  { id: "Kep-E-02", group: "E", round: "II", time: "10.33", what: "Subsidi ongkos angkut bahan pokok", pic: null, when: "15.00", urgency: "SEDANG", completeness: 57, domain: "Tidak relevan" },
  { id: "Kep-A-01", group: "A", round: "II", time: "10.32", what: "Penetapan prioritas layanan kesehatan", pic: "Sekda Prov. (sim)", when: "11.00", urgency: "TINGGI", completeness: 93, domain: "Tidak relevan" },
  { id: "Kep-D-01", group: "D", round: "I", time: "09.48", what: "Pendataan kelompok rentan terdampak", pic: "Dinsos (sim)", when: "12.00", urgency: "SEDANG", completeness: 81, domain: "OMSP perbantuan" },
];

export const injects = [
  { no: 1, at: "09.00", title: "Gangguan pelayanan dan konektivitas", issue: "Konektivitas dan pelayanan", objective: "Koordinasi operasional dan kesinambungan layanan", responders: ["C", "D", "E", "F"], status: "Dibahas", decisions: 9, dims: ["Pemerintahan", "Ekonomi", "Infrastruktur"] },
  { no: 2, at: "10.45", title: "Ketegangan sosial dan kebutuhan perlindungan masyarakat", issue: "Ketegangan sosial", objective: "Perlindungan masyarakat dan legalitas keputusan", responders: ["B", "C", "D"], status: "Dirilis", decisions: 5, dims: ["Keamanan", "Pemerintahan", "Sosial", "Informasi"] },
  { no: 3, at: "13.15", title: "Informasi dan perhatian eksternal", issue: "Informasi dan perhatian eksternal", objective: "Verifikasi, komunikasi, diplomasi", responders: ["A", "C"], status: "Terjadwal", decisions: null, dims: ["Informasi", "Diplomasi", "Sosial"] },
  { no: 4, at: "14.45", title: "Ketahanan ekonomi dan kebijakan", issue: "Ketahanan ekonomi dan kebijakan", objective: "Prioritas nasional dan keputusan terpadu", responders: ["A", "E", "F"], status: "Terjadwal", decisions: null, dims: ["Ekonomi", "Pemerintahan", "Keamanan", "Diplomasi"] },
] as const;

export const dimensions = ["Keamanan", "Pemerintahan", "Sosial", "Ekonomi", "Infrastruktur", "Informasi", "Diplomasi"] as const;

export const groups = [
  { id: "A", name: "Pimpinan strategis", sectors: [] as number[], decisions: 4, completeness: 88, openCoord: 0 },
  { id: "B", name: "Pertahanan, keamanan, intelijen", sectors: [1, 2, 3], decisions: 5, completeness: 79, openCoord: 1 },
  { id: "C", name: "Pemerintahan, hukum, diplomasi", sectors: [4, 5, 6, 25, 27], decisions: 6, completeness: 81, openCoord: 1 },
  { id: "D", name: "Sosial dan pelayanan publik", sectors: [7, 8, 9, 10, 11, 12], decisions: 7, completeness: 84, openCoord: 0 },
  { id: "E", name: "Ekonomi dan pembangunan", sectors: [13, 14, 15, 16, 17, 18], decisions: 4, completeness: 69, openCoord: 1 },
  { id: "F", name: "Infrastruktur dan teknologi", sectors: [19, 20, 21, 22, 23, 24, 26], decisions: 5, completeness: 74, openCoord: 1 },
  { id: "G", name: "Pengendali dan evaluator", sectors: [28], decisions: 0, completeness: 0, openCoord: 0 },
];

export const coordinations = [
  { from: "F", to: "D", topic: "Logistik obat ke Kab. X (fiktif)", form: "kesinambungan layanan", due: "10.50", status: "Terlambat", late: 7 },
  { from: "E", to: "F", topic: "Akses jalur distribusi", form: "dukungan sarana", due: "11.20", status: "Terbuka" },
  { from: "B", to: "C", topic: "Dasar hukum pengamanan jalur", form: "legalitas", due: "11.30", status: "Terbuka" },
  { from: "C", to: "B", topic: "Verifikasi informasi lapangan", form: "informasi", due: "11.00", status: "Diterima" },
  { from: "D", to: "C", topic: "Mekanisme dialog tokoh adat", form: "dukungan kebijakan", due: "10.40", status: "Selesai" },
] as const;

export const impactAspects = ["Keselamatan", "Kesehatan", "Pendidikan", "Pangan", "Ekonomi", "Masyarakat adat", "Kelompok rentan", "HAM", "Informasi"] as const;

// null = belum dinilai
export const impactMatrix: Record<string, (number | null)[]> = {
  A: [80, 75, 50, 60, 70, 40, 55, 45, 65],
  B: [95, 60, null, 40, 35, 30, 45, 38, 70],
  C: [70, 55, 40, 45, 50, 50, 60, 62, 90],
  D: [85, 95, 78, 80, 60, 45, 92, 58, 55],
  E: [50, 45, 35, 88, 95, null, 50, 30, 40],
  F: [75, 82, 55, 85, 78, 25, 48, 34, null],
};

export const rubric = [
  { key: "analisis", label: "Kualitas analisis situasi", short: "Analisis", weight: 15 },
  { key: "kecepatan", label: "Kecepatan dan ketepatan keputusan", short: "Kecepatan", weight: 15 },
  { key: "koordinasi", label: "Koordinasi lintas sektor", short: "Koordinasi", weight: 20 },
  { key: "kewenangan", label: "Kejelasan kewenangan dan legalitas", short: "Kewenangan", weight: 15 },
  { key: "perlindungan", label: "Perlindungan masyarakat dan HAM", short: "Perlindungan & HAM", weight: 15 },
  { key: "sumberdaya", label: "Pengelolaan sumber daya dan prioritas", short: "Sumber daya", weight: 10 },
  { key: "rekomendasi", label: "Kualitas rekomendasi dan rencana tindak lanjut", short: "Rekomendasi", weight: 10 },
] as const;

export const scores: Record<string, number[]> = {
  A: [5, 4, 4, 5, 4, 4, 4],
  B: [4, 4, 4, 4, 4, 3, 4],
  C: [4, 4, 5, 4, 4, 4, 4],
  D: [5, 5, 5, 5, 4, 3, 4],
  E: [4, 3, 4, 3, 4, 3, 4],
  F: [3, 4, 3, 4, 4, 3, 3],
};

export const scoreTrend: Record<string, [number, number]> = {
  A: [82, 86], B: [74, 78], C: [80, 84], D: [86, 91], E: [70, 72], F: [72, 69],
};

export const rundown = [
  { at: "08.00", label: "Registrasi", state: "done" },
  { at: "08.20", label: "Pembukaan", state: "done" },
  { at: "08.40", label: "Penjelasan aturan", state: "done" },
  { at: "09.00", label: "Kondisi awal", state: "done" },
  { at: "09.15", label: "Babak I", state: "done", note: "selesai 10.21 · +6 mnt" },
  { at: "10.15", label: "Istirahat", state: "done" },
  { at: "10.30", label: "Babak II", state: "active", note: "sekarang 10.51" },
  { at: "12.00", label: "Ishoma", state: "todo" },
  { at: "13.00", label: "Babak III", state: "todo" },
  { at: "14.30", label: "Istirahat", state: "todo" },
  { at: "14.45", label: "Babak IV", state: "todo" },
  { at: "16.00", label: "Presentasi", state: "todo" },
  { at: "16.30", label: "Tinjauan", state: "todo" },
  { at: "16.50", label: "Penutupan", state: "todo" },
] as const;

export const prepChecklist = [
  { at: "H-7", label: "Penetapan pimpinan dan pengendali" },
  { at: "H-6", label: "Finalisasi paket skenario" },
  { at: "H-5", label: "Pengesahan pack" },
  { at: "H-4", label: "Distribusi undangan kelompok" },
  { at: "H-3", label: "Uji restore dan checklist keamanan" },
  { at: "H-2", label: "Pemasangan jaringan dan layar besar" },
  { at: "H-1", label: "Briefing pengendali" },
  { at: "H", label: "Smoke test server" },
];

export const personnel = [
  { role: "Pimpinan latihan", have: 2, need: 2 },
  { role: "Pengendali utama", have: 4, need: 5 },
  { role: "Evaluator", have: 6, need: 7 },
  { role: "Sekretariat", have: 4, need: 5 },
  { role: "Perwakilan kelompok", have: 38, need: 42 },
];

export const products = [
  { label: "Penilaian situasi strategis", status: "Siap" },
  { label: "Analisis enam provinsi", status: "Sedang" },
  { label: "Analisis 28 sektor", status: "Sedang" },
  { label: "Matriks keputusan", status: "Siap" },
  { label: "Matriks koordinasi", status: "Siap" },
  { label: "Matriks dampak masyarakat", status: "Sedang" },
  { label: "Matriks risiko", status: "Belum" },
  { label: "Rencana tindak lanjut", status: "Belum" },
  { label: "Laporan evaluasi", status: "Belum" },
  { label: "Rekomendasi strategis", status: "Siap" },
] as const;

export const criteria = [
  { label: "Seluruh 28 sektor terwakili", auto: true, value: 100, text: "28/28" },
  { label: "Setiap rekomendasi memiliki penanggung jawab", auto: true, value: 92, text: "92%" },
  { label: "Enam provinsi memperoleh perhatian", auto: true, value: 100, text: "6/6" },
  { label: "Dampak terhadap masyarakat dianalisis", auto: true, value: 67, text: "67%" },
  { label: "Keputusan memiliki dasar kewenangan yang jelas", auto: true, value: 81, text: "81%" },
  { label: "Koordinasi lintas sektor terjadi di setiap babak", auto: false, checked: true },
  { label: "Isu informasi dan hoaks ditangani", auto: false, checked: true },
  { label: "Rencana tindak lanjut disusun", auto: false, checked: false },
  { label: "Rekomendasi strategis disepakati pimpinan", auto: false, checked: false },
  { label: "Laporan evaluasi diserahkan", auto: false, checked: false },
] as const;

export const provinceLiaisons = [
  { name: "Papua", present: true },
  { name: "Papua Barat", present: true },
  { name: "Papua Selatan", present: true },
  { name: "Papua Tengah", present: true },
  { name: "Papua Pegunungan", present: false },
  { name: "Papua Barat Daya", present: true },
];

export function scoreTotal(values: number[]) {
  return rubric.reduce((sum, r, i) => sum + (values[i] / 5) * r.weight, 0);
}

export function scoreCategory(total: number) {
  if (total >= 90) return "Sangat baik";
  if (total >= 80) return "Baik";
  if (total >= 70) return "Cukup";
  return "Kurang";
}

export const fmt = (n: number, digits = 1) =>
  n.toLocaleString("id-ID", { minimumFractionDigits: digits, maximumFractionDigits: digits });

export type ProvinceLayer = (typeof provinceLayers)[number];

/** Status + indikator fiktif per lapisan peta (berubah saat tab diklik) */
export const provinceLayerData: Record<ProvinceLayer, Record<string, { state: ProvinceState; indicator: string }>> = {
  Kesehatan: {
    pbd: { state: "TERTEKAN", indicator: "Stok obat 9 hari" },
    pb: { state: "NORMAL", indicator: "Stok obat 21 hari" },
    pt: { state: "TERTEKAN", indicator: "Antrean puskesmas +40%" },
    p: { state: "KRITIS", indicator: "Stok obat 4 hari" },
    pp: { state: "NORMAL", indicator: "Tenaga kesehatan 92%" },
    ps: { state: "NORMAL", indicator: "Stok obat 18 hari" },
  },
  Pangan: {
    pbd: { state: "NORMAL", indicator: "Harga beras +3%" },
    pb: { state: "NORMAL", indicator: "Harga beras +2%" },
    pt: { state: "KRITIS", indicator: "Harga beras +31%" },
    p: { state: "TERTEKAN", indicator: "Harga beras +14%" },
    pp: { state: "TERTEKAN", indicator: "Pasokan terhambat 3 hari" },
    ps: { state: "NORMAL", indicator: "Lumbung pangan 88%" },
  },
  Konektivitas: {
    pbd: { state: "NORMAL", indicator: "Jaringan 97% aktif" },
    pb: { state: "TERTEKAN", indicator: "2 ruas jalan terputus" },
    pt: { state: "TERTEKAN", indicator: "Bandara perintis tutup 1" },
    p: { state: "TERTEKAN", indicator: "Jaringan 71% aktif" },
    pp: { state: "KRITIS", indicator: "Akses udara saja" },
    ps: { state: "NORMAL", indicator: "Pelabuhan normal" },
  },
  Pendidikan: {
    pbd: { state: "NORMAL", indicator: "Sekolah buka 98%" },
    pb: { state: "NORMAL", indicator: "Sekolah buka 96%" },
    pt: { state: "TERTEKAN", indicator: "Sekolah buka 74%" },
    p: { state: "TERTEKAN", indicator: "Sekolah buka 69%" },
    pp: { state: "TANPA_DATA", indicator: "Belum ada laporan" },
    ps: { state: "NORMAL", indicator: "Sekolah buka 95%" },
  },
  Informasi: {
    pbd: { state: "TERTEKAN", indicator: "Hoaks terdeteksi 12" },
    pb: { state: "NORMAL", indicator: "Hoaks terdeteksi 3" },
    pt: { state: "KRITIS", indicator: "Hoaks terdeteksi 41" },
    p: { state: "KRITIS", indicator: "Hoaks terdeteksi 37" },
    pp: { state: "TERTEKAN", indicator: "Hoaks terdeteksi 9" },
    ps: { state: "NORMAL", indicator: "Hoaks terdeteksi 2" },
  },
};
