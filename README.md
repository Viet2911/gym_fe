# 🗓️ Chronicle — Personal Timeline App

Ứng dụng theo dõi cá nhân: timeline công việc, gym check-in/checkout, tracking cân nặng.

## 📁 Folder Structure

```
personal-timeline/
├── index.html              # Single-page app
├── css/
│   ├── variables.css       # CSS custom properties (theme)
│   ├── base.css            # Layout, sidebar, buttons, forms
│   ├── components.css      # Shared UI components
│   ├── dashboard.css       # Dashboard stats & quick check-in
│   ├── timeline.css        # Timeline cards
│   ├── gym.css             # Gym session, streak calendar
│   ├── weight.css          # Weight chart & list
│   ├── modal.css           # Modal system
│   └── toast.css           # Toast notifications
├── js/
│   ├── app.js              # Main app (router, theme, init)
│   └── modules/
│       ├── config.js       # LocalStorage config manager
│       ├── api.js          # REST API calls to Apps Script
│       ├── cloudinary.js   # Image upload to Cloudinary
│       ├── toast.js        # Toast notification system
│       ├── modal.js        # Modal system
│       ├── chart.js        # Vanilla Canvas weight chart
│       ├── timeline.js     # Timeline CRUD + image upload
│       ├── gym.js          # Gym check-in/out, streak, timer
│       ├── weight.js       # Weight CRUD + chart render
│       └── dashboard.js    # Dashboard stats aggregation
└── backend/
    └── Code.gs             # Google Apps Script backend
```

---

## 🚀 Deploy Guide

### Bước 1: Tạo Google Sheet

1. Vào [sheets.google.com](https://sheets.google.com) → tạo Spreadsheet mới
2. Copy **Sheet ID** từ URL:
   ```
   https://docs.google.com/spreadsheets/d/SHEET_ID_HERE/edit
   ```

### Bước 2: Deploy Google Apps Script

1. Vào [script.google.com](https://script.google.com) → **New Project**
2. Copy toàn bộ nội dung file `backend/Code.gs` vào editor
3. Thay `YOUR_GOOGLE_SHEET_ID` bằng Sheet ID ở Bước 1
4. Click **Deploy** → **New deployment**
5. Chọn:
   - Type: **Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
6. Click **Deploy** → copy **Web App URL**

> ⚠️ Lần đầu deploy cần cấp quyền Google Sheets

### Bước 3: Tạo Cloudinary Account

1. Đăng ký tại [cloudinary.com](https://cloudinary.com) (free tier: 25GB)
2. Vào **Settings** → **Upload** → **Upload presets**
3. Click **Add upload preset**:
   - Signing Mode: **Unsigned**
   - Folder: `chronicle`
4. Lưu lại **Preset name** và **Cloud name** (Dashboard → Cloud name)

### Bước 4: Cấu hình App

1. Mở `index.html` trong browser (hoặc deploy lên GitHub Pages / Netlify)
2. Click icon ⚙️ góc dưới sidebar
3. Điền:
   - **Google Apps Script URL**: Web App URL từ Bước 2
   - **Cloudinary Cloud Name**: từ Bước 3
   - **Cloudinary Upload Preset**: từ Bước 3
4. Click **Lưu cài đặt**

---

## 🌐 Deploy Frontend

### Option A: GitHub Pages (Free)
```bash
# Push folder lên GitHub repo
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/USERNAME/REPO.git
git push -u origin main

# Vào Settings → Pages → Source: main branch
```

### Option B: Netlify (Free, drag & drop)
1. Vào [netlify.com](https://netlify.com)
2. Kéo thả folder `personal-timeline/` vào Drop Zone

### Option C: Vercel
```bash
npm i -g vercel
cd personal-timeline
vercel
```

### Option D: Local
```bash
# Dùng Python simple server
cd personal-timeline
python3 -m http.server 8080
# Mở http://localhost:8080
```

---

## ✨ Features

| Feature | Chi tiết |
|---------|----------|
| **Timeline** | Thêm/sửa/xoá, upload ảnh Cloudinary, tag loại (Work/Gym/Personal) |
| **Gym Check-in** | Check-in với workout type, live timer, checkout tự động tính duration |
| **Streak** | Calendar 28 ngày, tự động tính streak liên tiếp |
| **Weight** | Log cân nặng theo ngày, biểu đồ canvas smooth, diff so với lần trước |
| **Dashboard** | Stats tổng hợp, recent timeline, quick check-in |
| **Dark/Light Mode** | Toggle theme, lưu preference |
| **Responsive** | Mobile-first, sidebar collapse |
| **Toast** | Notification hệ thống cho mọi action |

---

## 🏗️ Architecture

```
Browser
  └── app.js (Router + Init)
       ├── config.js (LocalStorage)
       ├── api.js (fetch → Apps Script)
       ├── cloudinary.js (XHR upload)
       ├── timeline.js
       ├── gym.js
       ├── weight.js
       └── dashboard.js

Apps Script (REST API)
  └── Google Sheets (Database)
       ├── Timeline sheet
       ├── GymLogs sheet
       └── Weights sheet

Cloudinary (CDN Image Storage)
```

---

## 🔧 Troubleshooting

**CORS Error**: Apps Script Web App phải deploy với "Anyone" access

**Upload ảnh thất bại**: Kiểm tra Cloudinary preset là "Unsigned"

**Dữ liệu không tải**: Mở DevTools → Network, kiểm tra response từ Apps Script URL

**Sheet không tạo tự động**: Lần đầu dùng cần cấp quyền trong Apps Script
