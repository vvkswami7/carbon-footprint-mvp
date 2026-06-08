---
title: Carbon Footprint MVP
emoji: 🌍
colorFrom: green
colorTo: blue
sdk: docker
app_port: 3000
pinned: false
---

# Carbon Footprint Awareness Platform

A Next.js MVP that helps individuals estimate, visualize, and reduce their weekly carbon footprint through onboarding, dashboard insights, and daily eco-actions.

## Features

- Three-step onboarding calculator for transport, diet, and energy.
- LocalStorage-backed footprint state with React Context.
- Recharts donut chart for emissions by category.
- Daily action tracker that updates current footprint scores.
- Personalized insights based on the highest emission category.

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Docker

```bash
docker build -t carbon-footprint-mvp .
docker run -p 3000:3000 carbon-footprint-mvp
```
