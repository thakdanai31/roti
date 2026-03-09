# 🫓 Roti Shop - ร้านโรตีและเครื่องดื่ม

ระบบจัดการร้านโรตีและเครื่องดื่ม แบบ Full Stack พัฒนาด้วย Next.js 14

## เทคโนโลยีที่ใช้

- **Frontend/Backend**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: MySQL 8.0
- **ORM**: Prisma
- **Authentication**: NextAuth.js (Credentials)
- **Containerization**: Docker & Docker Compose
- **Database Management**: phpMyAdmin

## ⚡ Quick Start

### ข้อกำหนดเบื้องต้น
- Docker & Docker Compose
- Node.js 18+ (สำหรับ development แบบ local)

### รันด้วย Docker (แนะนำ)

```bash
# 1. Clone โปรเจกต์
cd roti-shop

# 2. สร้าง package-lock.json (ต้องทำก่อน build Docker)
npm install

# 3. รัน Docker Compose
docker compose up -d --build

# 4. รัน migration และ seed (ครั้งแรก)
docker exec -it roti-nextapp npx prisma migrate dev --name init
docker exec -it roti-nextapp npx prisma db seed
```

### รันแบบ Local Development

```bash
# 1. ติดตั้ง Dependencies
npm install

# 2. รัน MySQL ด้วย Docker (เฉพาะ database)
docker compose up mysql phpmyadmin -d

# 3. แก้ DATABASE_URL ใน .env ให้ชี้ไปที่ localhost
# DATABASE_URL="mysql://roti_user:roti_password@localhost:3306/roti_shop"

# 4. รัน Prisma Migration
npx prisma migrate dev --name init

# 5. Seed ข้อมูลเริ่มต้น
npx prisma db seed

# 6. รัน Development Server
npm run dev
```

## 🌐 URLs

| Service     | URL                       |
| ----------- | ------------------------- |
| เว็บแอป     | http://localhost:3000      |
| phpMyAdmin  | http://localhost:8080      |
| MySQL       | localhost:3306             |

## 👤 บัญชีเริ่มต้น

| Role  | Email                  | Password  |
| ----- | ---------------------- | --------- |
| Admin | admin@roti-shop.com    | admin123  |
| User  | user@roti-shop.com     | user123   |

## 📁 โครงสร้างโปรเจกต์

```
roti-shop/
├── docker-compose.yml        # Docker services config
├── Dockerfile                 # Next.js container build
├── docker-entrypoint.sh       # Container startup script
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── seed.ts                # Sample data
├── src/
│   ├── app/
│   │   ├── layout.tsx         # Root layout
│   │   ├── page.tsx           # Home page
│   │   ├── login/             # Login page
│   │   ├── register/          # Register page
│   │   ├── menu/              # Menu + product detail
│   │   ├── cart/              # Shopping cart
│   │   ├── orders/            # Order history
│   │   ├── admin/             # Admin dashboard & CRUD
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx       # Dashboard
│   │   │   ├── categories/
│   │   │   ├── products/
│   │   │   ├── orders/
│   │   │   └── customers/
│   │   └── api/               # API Routes
│   │       ├── auth/
│   │       ├── categories/
│   │       ├── products/
│   │       ├── cart/
│   │       ├── orders/
│   │       └── admin/
│   ├── components/
│   │   ├── Navbar.tsx
│   │   └── SessionProvider.tsx
│   ├── lib/
│   │   ├── auth.ts
│   │   ├── auth-utils.ts
│   │   └── prisma.ts
│   ├── types/
│   │   └── next-auth.d.ts
│   └── middleware.ts          # Role-based access control
└── .env                       # Environment variables
```

## 🔒 สิทธิ์การเข้าถึง

- **Public**: หน้าแรก, เมนู, ล็อกอิน, สมัครสมาชิก
- **USER**: ตะกร้า, สั่งอาหาร, ประวัติสั่งซื้อ
- **ADMIN**: Dashboard, จัดการสินค้า/หมวดหมู่/ออเดอร์/ลูกค้า

## ✨ ฟีเจอร์หลัก

- 🔐 ระบบ Authentication (Login/Register)
- 👤 Role-based Access Control (ADMIN/USER)
- 🫓 ดูเมนูแยกหมวดหมู่ (ร้อน/เย็น/แป้ง)
- 🛒 ตะกร้าสินค้า
- 📋 สั่งอาหารและดูประวัติ
- ⚙️ Admin Dashboard
- 📊 จัดการสินค้า/หมวดหมู่/ออเดอร์ CRUD
