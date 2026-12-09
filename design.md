# FactoryHub GlowUp — Design System (`design.md`)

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
- **Accent**: `#6366f1` (Indigo) / soft `rgba(99, 102, 241, 0.15)`
- **Text**: Primary `#e4e4e7`, Muted `#a1a1aa`

## 3. Sidebar Layout & Behavior
- **3-State Toggle** (`#fh-sidebar-toggle` di luar sisi kanan sidebar):
  1. `expanded` (default `256px`, bisa di-resize `180px–450px`)
  2. `collapsed` (`68px` icon-only, rata tengah)
  3. `hidden` (`0px`, konten full-width)
- **Menu Items**:
  - Wajib **1 baris** (`white-space: nowrap; text-overflow: ellipsis`)
  - **Rata kiri** (`justify-content: flex-start; text-align: left`)
  - Panah chevron (`v` / `^`) selalu **rata kanan** (`margin-left: auto`)
