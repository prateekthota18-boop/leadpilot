# 🏥 Clinic Lead Finder

A powerful full-stack dashboard built for agencies to find skincare clinics without websites and manage them as leads.

## 🚀 Features

- **Smart Search**: Find skin clinics in any location using Google Maps data (via SerpAPI).
- **Auto-Filtering**: Automatically identifies clinics without websites (high-conversion prospects).
- **Lead CRM**: Manage statuses (New, Contacted, Interested, etc.) and add custom notes.
- **WhatsApp Integration**: Single-click to open WhatsApp with a pre-filled outreach message.
- **Data Export**: Download all your leads as a CSV file for cold calling or email campaigns.
- **Premium UI**: Modern dark-themed dashboard built with Next.js, Tailwind CSS, and Lucide icons.

## 🛠️ Tech Stack

- **Frontend**: Next.js 15 (App Router), Tailwind CSS
- **Backend**: Next.js Route Handlers (Node.js)
- **Database**: Supabase
- **API**: SerpAPI (Google Local Results)

## 📂 Folder Structure

```text
clinic-lead-finder/
├── app/                  # Next.js App Router
│   ├── api/              # API Routes (Search, Leads, Stats, Export)
│   ├── leads/            # Leads management page
│   ├── search/           # Clinic search page
│   ├── globals.css       # Premium dark theme styles
│   ├── layout.tsx        # Main layout with Sidebar
│   └── page.tsx          # Dashboard overview
├── components/           # Reusable UI components
├── lib/                  # Utilities (Supabase client, Types)
├── public/               # Static assets
├── .env.local            # Environment variables (API Keys)
└── supabase-schema.sql   # SQL to set up your database
```

## ⚙️ Local Setup

### 1. Clone & Install
```bash
cd clinic-lead-finder
npm install
```

### 2. Configure Environment Variables
Rename `.env.local.example` to `.env.local` and fill in your keys:
- **Supabase**: Create a project at [supabase.com](https://supabase.com).
- **SerpAPI**: Get a key at [serpapi.com](https://serpapi.com).

### 3. Setup Database
Go to your Supabase SQL Editor and run the contents of `supabase-schema.sql`.

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to see the app.

## 🔑 API Keys Guide

1. **Supabase URL & Anon Key**: Found in `Project Settings` -> `API` on Supabase.
2. **SerpAPI Key**: Found in your [Dashboard](https://serpapi.com/dashboard) after signing up.

## 📄 License

MIT
