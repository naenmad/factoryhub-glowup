# FactoryHub GlowUp

![FactoryHub GlowUp Banner](assets/banner.png)

Browser Extension (**Manifest V3**) untuk merombak tampilan dan pengalaman pengguna (**UI/UX**) portal internal **FactoryHub** (`https://factoryhub.summitadyawinsa.co.id`) milik PT Summit Adyawinsa Indonesia agar lebih bersih, konsisten, dan nyaman dipakai sehari-hari tanpa mengubah source code server.

## Fitur Utama

- **Obsidian/Zinc Dark & Light System:** Palet gelap `#09090b` / `#121216` / `#18181b` (menggantikan background navy bawaan) dengan satu aksen utama **Violet (`#7c3aed`)** yang lolos kontras WCAG AA, serta dukungan penuh untuk Light Mode.
- **Home Page Operations Hub:** Merombak halaman utama dari kartu animasi foto penuh menjadi layout *split-media* yang rapi, tanpa efek blur/loop berlebihan, dengan kartu utama dan pendukung yang mudah dipindai.
- **Sidebar 2-State & Resizable:** Tombol toggle di luar sisi kanan sidebar (`expanded` / `hidden`), dukungan drag-to-resize (`180px–450px`) yang tersimpan di `localStorage`, highlight aktif tunggal yang akurat, serta drawer responsif untuk layar kecil.
- **Quality Control Overhaul & Multi-Page Pagination:**
  - Header ringkas, toolbar pencarian khusus (dengan tombol *Clear*), dan filter status cepat.
  - Pilihan jumlah baris **`10 / 25 / 50 / 100` per halaman** di seluruh halaman Quality ber-pagination (mengambil halaman server secara paralel di background).
  - Perapihan kartu tugas (*My Quality Tasks*) dan modal **Manual Book** (termasuk switcher bahasa dan tombol *Versi Cetak/PDF*).
- **Zero Emoji Policy (Lucide Icons):** Mengganti emoji dekoratif di sidebar, isi halaman, dan modal Manual Book dengan ikon **Lucide SVG** (`stroke-width: 1.75`) yang seragam.
- **Minimalist Login Page:** Mempertahankan foto latar dengan scrim gelap yang nyaman, kartu login solid, dan tombol *show/hide password* yang aksesibel.

## Struktur Proyek

```text
factoryhub-glowup/
├── assets/             # Icon extension (16, 48, 128px) & banner preview
├── scripts/
│   └── main.js         # DOM normalizer, sidebar controller, home & quality UX
├── styles/
│   └── global.css      # Design tokens, dark/light overhaul, responsive layout
├── design.md           # Standar UI/UX & palet warna proyek
├── manifest.json       # Konfigurasi Chrome Extension (Manifest V3)
└── README.md
```

## Cara Install (Chrome / Edge)

1. Clone atau download repository ini ke komputer Anda.
2. Buka `chrome://extensions` (atau `edge://extensions`).
3. Aktifkan **Developer mode** di pojok kanan atas.
4. Klik **Load unpacked** dan pilih folder `factoryhub-glowup`.
5. Buka atau refresh `https://factoryhub.summitadyawinsa.co.id`.

> **Catatan Update:** Setelah menarik perubahan terbaru (`git pull`), klik tombol **Reload** pada kartu *FactoryHub GlowUp* di `chrome://extensions`, lalu refresh tab FactoryHub.

## Kontribusi & Lisensi

- Baca [CONTRIBUTING.md](CONTRIBUTING.md) untuk panduan pengembangan lokal dan standar UI ([design.md](design.md)).
- Riwayat perubahan tersedia di [CHANGELOG.md](CHANGELOG.md).
- Proyek ini dilisensikan di bawah [MIT License](LICENSE).
