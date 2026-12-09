# Changelog

## [0.2.0] - 2026-12-09
### Added
- Extension icons (`16x16`, `48x48`, `128x128`) dan banner deskripsi di `assets/`.
- Perombakan Home Page menjadi Operations Hub dengan kartu *split-media*.
- Overhaul seluruh halaman **Quality Control** (`/quality/*`) termasuk toolbar pencarian khusus, filter status cepat, dan pagination multi-halaman (`10 / 25 / 50 / 100` per page).
- Perbaikan halaman **Edit / Create / Revise Checksheet Template**: tombol Delete/Undo pada *Reference Images*, upload dengan *Drag & Drop* dan *Paste Clipboard* (`Ctrl+V` / `Cmd+V`), serta kontras `#selected-count-badge`.
- Perapihan modal **Manual Book** (header, language switcher, tombol cetak/tutup, ikon Lucide).
- `LICENSE` (MIT) dan `CONTRIBUTING.md`.

### Changed
- Palet dark mode diseragamkan ke Obsidian/Zinc (`#09090b` / `#121216` / `#18181b`) dengan aksen utama **Violet (`#7c3aed`)**.
- Penyeragaman tipografi (`Inter` + `tabular-nums`), tombol `.btn-primary` / `.btn-secondary`, dan penggantian emoji fungsional ke Lucide SVG.
- Deteksi menu aktif sidebar menggunakan path paling spesifik agar tidak ada double-highlight.

## [0.1.0] - 2026-12-09
### Added
- Rilis awal: dark mode overhaul, sidebar 2-state toggle & drag-to-resize, ikon Lucide sidebar, serta desain ulang halaman login.
