# Rifan Financindo Interactive Brochure (versi Astro)

Clone dari `interactive-brochure` (Next.js). Framework diganti ke Astro; UI interaktif tetap React (island dengan `client:load`).

## Perintah

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Dev server di http://localhost:4321 |
| `npm run build` | Build statis ke `dist/` |
| `npm run preview` | Menjalankan hasil build |
| `npm test` | Unit test simulasi |
| `npm run typecheck` | `astro check` |

## Struktur

- `src/pages/index.astro` — halaman utama
- `src/layouts/BaseLayout.astro` — head, metadata, font
- `src/features/brochure/`, `src/components/`, `src/lib/`, `src/config/` — kode brosur
- `src/styles/globals.css` — tema Tailwind v4

## Beda dari versi Next.js

- `next/image` diganti `src/components/ui/Image.tsx` (<img> biasa, tanpa optimasi otomatis). Kompres gambar sebelum ditaruh di `public/images/`.
- `next/font` diganti `@fontsource-variable/plus-jakarta-sans`.
- Env var domain produksi: `PUBLIC_SITE_URL` (dulu `NEXT_PUBLIC_SITE_URL`).
- ESLint belum dikonfigurasi (config lama khusus Next.js).

## Dashboard admin (video & testimoni)

Slide **Video** dan **Testimoni** membaca datanya dari database SQLite, bukan dari `content.ts`. Isinya diubah lewat dashboard di `/admin` (satu akun admin). Slide lain tetap statis.

- Item berstatus **Draft** tidak tampil di brosur; hanya **Tayang** yang tampil.
- Foto diunggah lalu otomatis dikecilkan dan diubah ke WebP. Video (WebM/MP4, 9:16) disimpan di server, maksimal 60 MB (`MAX_VIDEO_MB`).
- Saat database masih kosong, ia diisi otomatis dari konten bawaan (3 video dan 3 testimoni).
- Semua data ada di `DATA_DIR` (default `./data`): `brochure.db` dan folder `uploads/`. Cadangkan keduanya secara rutin.

### Menjalankan lokal

```bash
cp .env.example .env
npm run admin:hash -- "kata-sandi-anda"   # tempel hasilnya (ADMIN_PASSWORD_HASH=...) ke .env
# isi SESSION_SECRET (acak, min. 32 karakter) di .env
npm run dev                                # lalu buka http://localhost:4321/admin
```

Butuh **Node.js 22.13 atau lebih baru** (memakai `node:sqlite` bawaan, tanpa dependensi native).

### Deploy di VPS

```bash
git pull && npm ci
PUBLIC_SITE_URL=https://brosur.contoh.com npm run build   # domain harus sudah benar saat build
node --env-file=.env dist/server/entry.mjs                 # default 127.0.0.1:4321 (atur HOST/PORT)
```

`.env` di VPS berisi `ADMIN_USER`, `ADMIN_PASSWORD_HASH`, `SESSION_SECRET`, dan sebaiknya `DATA_DIR=/var/lib/rfb-brochure` (di luar folder kode, supaya tidak hilang saat deploy ulang). Jalankan sebagai service, mis. systemd:

```ini
# /etc/systemd/system/rfb-brochure.service
[Service]
WorkingDirectory=/var/www/interactive-brochure
Environment=HOST=127.0.0.1 PORT=4321
ExecStart=/usr/bin/node --env-file=/var/www/interactive-brochure/.env dist/server/entry.mjs
Restart=always
User=www-data
[Install]
WantedBy=multi-user.target
```

nginx (HTTPS lewat certbot). Baris `Host` dan `X-Forwarded-*` **wajib** ada, kalau tidak login admin ditolak 403:

```nginx
client_max_body_size 70m;          # lebih besar dari MAX_VIDEO_MB

location /uploads/ {               # video & foto dilayani nginx langsung, ringan untuk Node
  alias /var/lib/rfb-brochure/uploads/;
  expires 1y;
  add_header Cache-Control "public, immutable";
}
location / {
  proxy_pass http://127.0.0.1:4321;
  proxy_set_header Host $host;
  proxy_set_header X-Forwarded-Proto $scheme;
  proxy_set_header X-Forwarded-For $remote_addr;
}
```

Catatan: batas 5 percobaan login per 15 menit disimpan di memori proses (reset saat service restart).
