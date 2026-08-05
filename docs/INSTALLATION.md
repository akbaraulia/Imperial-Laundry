# Installation Guide — LaundryFlow

This guide provides step-by-step instructions for installing and running LaundryFlow from source.

---

## 1. System Requirements

- **Node.js:** v20.x or higher
- **Package Manager:** npm v10.x or higher
- **Database:** SQLite 3 (Default, no external database server needed)
- **Operating System:** Windows 10/11, macOS, or Linux

---

## 2. Installation Steps

### Step 1: Extract Source Code
Extract `laundryflow-v1.0.0.zip` to your target workspace directory.

### Step 2: Install Dependencies
Open a terminal in the root directory and run:
```bash
npm install
```

### Step 3: Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Ensure `DATABASE_URL="file:./dev.db"` is set.

### Step 4: Run Database Migrations
Synchronize your SQLite database schema:
```bash
npx prisma migrate dev
```

### Step 5: Seed Demonstration Data (Optional)
Populate sample customers, services, orders, complaints, and demo accounts:
```bash
npm run db:seed
```

### Step 6: Start Development Server
Launch the application:
```bash
npm run dev
```
Access the application at [http://localhost:3000](http://localhost:3000).

---

## 3. Production Build

To build and run in production mode:
```bash
npm run build
npm run start
```
