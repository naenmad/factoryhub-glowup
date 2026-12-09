# FactoryHub GlowUp — Design System (`design.md`)

Dial: ENERGY 1 / RHYTHM 2 / MOTION 1

Dokumen ini menjadi standar konsistensi UI/UX untuk seluruh perbaikan di **FactoryHub GlowUp**.

## 1. Iconography (Zero Emoji Policy)
- **Library**: **Lucide Icons** (inline SVG `24x24`, `fill="none"`, `stroke="currentColor"`, `stroke-width="1.75"`, `stroke-linecap="round"`, `stroke-linejoin="round"`).
- **Dilarang**: Menggunakan emoji (`📦`, `🚜`, `✨`, dll.) sebagai ikon UI di sidebar, header, tombol, atau card.
- **Ukuran**:
  - Sidebar menu icon: `18px × 18px` (`flex-shrink: 0`)
  - Header / action button icon: `18px × 18px`
  - Collapsed sidebar icon: `20px × 20px`
- **Warna**: Menggunakan `currentColor` agar otomatis mengikuti state default (`#a1a1aa`), hover (`#c7d2fe`), dan active (`#ffffff` / `#818cf8`).

## 2. Color Palette (Dark Mode)
- **App Background**: `#09090b`
- **Sidebar Background**: `#0c0c0f` dengan `border-right: 1px solid rgba(255, 255, 255, 0.12)`
- **Surface / Card**: `#18181b`
- **Accent**: `#7c3aed` (Violet/Ungu, hover `#6d28d9`) / `#8b5cf6` / soft `rgba(139, 92, 246, 0.14)`
- **Text**: Primary `#e4e4e7`, Muted `#a1a1aa`

## 3. Sidebar Layout & Behavior
- **2-State Toggle** (`#fh-sidebar-toggle` di luar sisi kanan sidebar):
  1. `expanded` (default `256px`, bisa di-resize `180px–450px`)
  2. `hidden` (`0px`, konten full-width)
- **Menu Items**:
  - Wajib **1 baris** (`white-space: nowrap; text-overflow: ellipsis`)
  - **Rata kiri** (`justify-content: flex-start; text-align: left`)
  - Panah chevron (`v` / `^`) selalu **rata kanan** (`margin-left: auto`)

## 4. Home Page & Accessibility
- **Operations Hub**: Header (`min-height: 112px`) menampilkan sapaan user di kiri dan panel foto landscape (`300px` desktop, `220px` tablet) di kanan dengan fade halus ke `--fh-surface`, tanpa kotak tanggal atau status "System Online".
- **Split-Media Cards**: Seluruh kartu modul memakai surface solid `--fh-surface` (`12px` radius, `1px solid var(--fh-border)`) di kiri untuk ikon Lucide + teks, dan panel foto di kanan (`96px` kartu biasa, `176px` kartu utama `.fh-home-card--featured`). Tanpa `backdrop-blur`, tanpa animasi loop (`floatY`, `blob`, `animate-ping`), dan tanpa badge di atas `<h1>`. Login page tetap menampilkan background image dengan scrim gelap `rgba(9, 9, 11, 0.74)`.
- **Hierarchy**: Section title menjadi `<header><h2>` teks + subjudul, bukan kartu palsu; modul utama memakai `.fh-home-card--featured` (`span 2`).
- **Contrast & Focus**: Semua teks lolos WCAG AA (`>= 4.5:1`), tombol submit login `#4f46e5` (`6.29:1`), dan `:focus-visible` (`2px solid #818cf8`) aktif di semua kontrol.
- **Mobile**: Breakpoint `<= 1024px` (2 kolom) dan `<= 640px` (1 kolom, media panel disembunyikan), tap target minimum `44px × 44px`, sidebar sebagai drawer overlay di `<= 768px`.

## 5. Global Page Normalization (All Pages)
- **Typography**: Seluruh halaman diseragamkan ke `Inter` dengan `tabular-nums` (`font-mono` / `font-serif` dekoratif dinetralkan, kecuali `<code>`/`<pre>`).
- **Color & Gradients**: Maksimal 1 aksen utama (**Violet/Ungu** `#7c3aed` / `#8b5cf6`) + 3 warna status semantik (Green, Amber, Red). Seluruh `bg-gradient-*`, `backdrop-blur-*`, dan animasi loop (`animate-pulse`, `animate-ping`, `animate-bounce`) di `<main>` dinonaktifkan (`animate-spin` tetap untuk spinner loading).
- **Buttons**: Radius `8px`, `min-height: 36px` (`44px` di mobile), primary button `#7c3aed` / `#ffffff` (`5.70:1` WCAG AA), dan `:focus-visible` `2px solid #818cf8`.
- **Icons & Emoji**: Emoji dekoratif di `<main>` dibersihkan otomatis (termasuk via `MutationObserver` untuk konten dinamis) dan ikon SVG UI diseragamkan ke `stroke-width: 1.75` (`round` cap/join).
