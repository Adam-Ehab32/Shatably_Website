# Shatably Frontend

Shatably is a construction and home-improvement services platform that connects clients with skilled providers and workers. Clients can publish projects, browse provider profiles, review applications and invitations, and manage contracts, milestones, payments, and reviews. Providers can present their services, find projects, submit applications, and manage work with clients. The frontend also includes messaging, notifications, and role-based administration.

This repository contains the React + Vite frontend single-page application (SPA). The interface supports Arabic and English, including right-to-left layout.

Backend repo: [Shatably](https://github.com/Mo-Ahmed2004/Shatably).

## Used Technologies

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-20.11%2B-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![React Router](https://img.shields.io/badge/React_Router-7-CA4245?logo=reactrouter&logoColor=white)](https://reactrouter.com/)
[![TanStack Query](https://img.shields.io/badge/TanStack_Query-5-FF4154)](https://tanstack.com/query)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

## Quick Start

Requires Node.js `20.11` or newer and npm.

```sh
git clone https://github.com/Adam-Ehab32/Shatably_Website.git
cd Shatably_Website
npm ci
npm run dev
```

By default, Vite proxies `/api` to the hosted development API. To use a local backend, set `API_PROXY_TARGET=http://localhost:3000` in `.env`.

## Technology Stack

### Runtime dependencies

| Package | Version | Purpose |
| --- | --- | --- |
| `@tanstack/react-query` | `^5.108.7` | Server state and API request caching |
| `lucide-react` | `^1.93.0` | Icons |
| `react` | `^19.0.0` | UI framework |
| `react-dom` | `^19.0.0` | React DOM rendering |
| `react-router-dom` | `^7.0.0` | Client-side routing |

### Development dependencies

| Package | Version | Purpose |
| --- | --- | --- |
| `@tailwindcss/vite` | `^4.3.5` | Tailwind CSS integration for Vite |
| `@vitejs/plugin-react` | `^4.7.0` | React support for Vite |
| `tailwindcss` | `^4.0.0` | Utility-first CSS |
| `vite` | `^6.0.0` | Development server and production bundler |
