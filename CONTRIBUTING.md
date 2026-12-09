# Panduan Kontribusi (`CONTRIBUTING.md`)

Terima kasih sudah ingin berkontribusi ke **FactoryHub GlowUp**. Extension ini merombak UI/UX portal internal FactoryHub langsung di sisi client tanpa mengubah source code server.

## 1. Setup Pengembangan Lokal

1. Fork dan clone repository ini:
   ```bash
   git clone https://github.com/naenmad/factoryhub-glowup.git
   cd factoryhub-glowup
   ```
2. Buka `chrome://extensions` (atau `edge://extensions`), aktifkan **Developer mode**, klik **Load unpacked**, lalu pilih folder `factoryhub-glowup`.
3. Setiap kali mengedit [styles/global.css](styles/global.css) atau [scripts/main.js](scripts/main.js), klik **Reload** di `chrome://extensions` dan refresh tab FactoryHub.

## 2. Standar Desain & Kode

Semua perubahan UI wajib mengikuti [design.md](design.md):
- **Palet Warna:** Obsidian/Zinc (`#09090b`, `#121216`, `#18181b`, `#27272a`) dengan satu aksen utama **Violet (`#7c3aed` / `#8b5cf6`)** dan 3 warna status semantik (Green, Amber, Red).
- **Zero Emoji Policy:** Jangan gunakan emoji sebagai ikon UI. Gunakan **Lucide Icons** (`stroke-width="1.75"`, `stroke-linecap="round"`, `stroke-linejoin="round"`).
- **Aksesibilitas:** Pastikan teks memenuhi kontras WCAG AA (`>= 4.5:1`), kontrol interaktif memiliki `:focus-visible`, dan layout responsif di mobile (`<= 768px`).
- **Keamanan:** Jangan pernah commit file `.env`, cookie, atau kredensial apa pun.

## 3. Verifikasi Sebelum Pull Request

1. Pastikan tidak ada error sintaks JavaScript:
   ```bash
   node --input-type=commonjs --check < scripts/main.js
   ```
2. Pastikan `manifest.json` valid:
   ```bash
   python3 -m json.tool manifest.json >/dev/null
   ```
3. Uji perubahan di **Dark Mode** dan **Light Mode**, serta pada ukuran layar desktop dan mobile.
4. Buat Pull Request dengan deskripsi singkat perubahan dan screenshot sebelum/sesudah jika mengubah tampilan.
