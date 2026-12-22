# Chitkaar 2.0 — Frontend Context

## Purpose

This document defines the frontend architecture, conventions, implementation rules, routes, components, and frontend-specific decisions for Chitkaar 2.0.

Codex must read this document before modifying frontend code.

---

# 1. Technology

The frontend uses:

- Next.js 16.3.3
- React 19.2.8
- TypeScript
- Next.js App Router
- Tailwind CSS 4
- Lucide React
- next-themes
- Zod for validation where appropriate

The application uses the `src/` directory.

---

# 2. App Router

The project uses the Next.js App Router.

Important route areas:

```text
src/app/
├── admin/
├── events/
├── api/
└── ...