# ระบบจองห้องประชุม (Meeting Room Booking)

Full-stack web app — Next.js 14 (App Router) + TypeScript + Tailwind CSS

## Local Development

```bash
npm install
npm run dev
# เปิด http://localhost:3000
```

ตอน dev จะใช้ `data/bookings.json` เป็นที่เก็บข้อมูล (อัตโนมัติ)

## Production Deploy บน Vercel

### Step 1 — Push ขึ้น GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/<USERNAME>/<REPO>.git
git branch -M main
git push -u origin main
```

### Step 2 — Import ใน Vercel

1. ไปที่ https://vercel.com/new
2. เลือก team **bonus-projects-1fc7b017**
3. Import repo → กด **Deploy** (ยังไม่ต้องตั้ง env vars)

### Step 3 — เพิ่ม KV Storage

1. ใน Vercel Dashboard → เลือก project
2. แท็บ **Storage** → **Create Database** → เลือก **Upstash Redis** (KV-compatible)
3. ตั้งชื่อ DB → **Create**
4. **Connect Project** → เลือก project ของคุณ
5. env vars (`KV_REST_API_URL`, `KV_REST_API_TOKEN`, ฯลฯ) จะถูกใส่ให้อัตโนมัติ

### Step 4 — Redeploy

แท็บ **Deployments** → จุดสามจุดข้าง deployment ล่าสุด → **Redeploy**

เสร็จ! URL จะอยู่ที่ `https://<project-name>.vercel.app`

## Storage Layer

`lib/storage.ts` ตรวจ env vars อัตโนมัติ:

| Environment | Storage |
|---|---|
| Local (ไม่มี `KV_REST_API_URL`) | JSON file ที่ `data/bookings.json` |
| Vercel (มี KV env vars) | Vercel KV (Upstash Redis) |

## Features

- ✅ จอง/แก้ไข/ลบ ห้องประชุม (CRUD)
- ✅ Validation: capacity, end-time > start-time, ฟิลด์ครบ
- ✅ Conflict detection ห้องเดียวกัน เวลาทับซ้อน
- ✅ Filter ตามห้อง, sort ตามวัน/เวลา
- ✅ Status badge: กำลังจะมาถึง / กำลังประชุม / เสร็จสิ้น
- ✅ Responsive design (mobile + desktop)
