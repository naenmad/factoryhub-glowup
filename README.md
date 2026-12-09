# FactoryHub GlowUp

Browser Extension (Manifest V3) untuk merombak dan memperbaiki tampilan **UI/UX FactoryHub** (`https://factoryhub.summitadyawinsa.co.id`).

## Kenapa Extension Ini Dibuat?
Tampilan dan alur penggunaan (UX) bawaan FactoryHub saat ini masih kurang nyaman dan kurang responsif—terutama di bagian navigasi sidebar, ruang kerja yang sempit/tidak proporsional, serta kontras dark mode yang belum optimal. Extension ini hadir sebagai perbaikan langsung di sisi client tanpa mengubah source code asli server.

## Fitur Perbaikan Saat Ini
- **Dark Mode Overhaul**: Palet warna gelap yang lebih konsisten, nyaman di mata, dan kontras yang jelas.
- **Sidebar 3-State Toggle**: Tombol kontrol di luar sisi kanan sidebar untuk beralih antara mode **Normal**, **Icon-Only**, dan **Tersembunyi (Full Width)**.
- **Resizable Sidebar**: Lebar sidebar bisa digeser sesuai kebutuhan dan tersimpan otomatis di `localStorage`.
- **Responsive Content Sync**: Area konten utama otomatis menyesuaikan lebar saat sidebar diubah ukurannya.

## Cara Install (Chrome / Edge)
1. Buka `chrome://extensions` (atau `edge://extensions`).
2. Aktifkan **Developer mode** di pojok kanan atas.
3. Klik **Load unpacked** dan pilih folder `factoryhub-glowup`.
4. Buka atau refresh `https://factoryhub.summitadyawinsa.co.id`.
