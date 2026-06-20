---
title: Carbon Footprint Awareness Platform
emoji: 🌍
colorFrom: green
colorTo: blue
sdk: docker
app_port: 3000
pinned: false
---

# Carbon Footprint Awareness Platform
## *A Prompt War Submission: AI-Powered Sustainability with Enterprise-Grade Reliability*

A production-ready Next.js platform that combines **advanced prompt engineering** with **enterprise-grade fallback mechanisms** to deliver personalized carbon reduction insights. Built with accessibility-first design and zero-PII privacy guarantees.

---

## 🧠 Brain of the Platform: Prompt Engineering & GenAI

### Google Gemini 1.5 Flash Integration
This platform leverages **Google Gemini 1.5 Flash** via the `@google/genai` SDK to generate personalized, context-aware carbon reduction insights. Our prompt engineering strategy delivers production-grade reliability:

#### Few-Shot Prompting Strategy
We employ a sophisticated few-shot prompting approach that provides Gemini with:
- **Baseline emission profiles** from user onboarding (transport miles, diet profile, energy usage)
- **Completed action history** tracking which eco-actions users have already performed
- **Contextual examples** of high-impact, difficulty-graded recommendations

This enables Gemini to generate **category-specific, persona-aware insights** that are highly relevant to individual users.

#### Structured JSON Schema & Validation
All AI responses are constrained to a strict JSON schema:
```typescript
{
  category: "transport" | "diet" | "energy",
  title: string,
  reductionEstimateKg: number,
  difficulty: "Easy" | "Medium" | "Hard"
}
```
This eliminates hallucination risks and ensures downstream systems can reliably consume the output.

#### Temperature: 0.4 for Factual Reliability
We set `temperature=0.4` to prioritize **factual accuracy and consistency** over creative variation. This critical parameter ensures:
- Reproducible carbon estimates
- Deterministic difficulty classifications
- Reliable CO2e reduction calculations (not speculative)

---

## 🛡️ Enterprise Robustness & Fallback Engine

### Offline-First Error Boundary
Our system implements a **graceful degradation architecture** that ensures zero downtime:

1. **Vertex AI/Gemini Timeout or Failure**
   - If the AI endpoint fails to respond within 5 seconds, or returns a 5xx error
   - The system **instantly triggers the fallback engine** without user-facing latency

2. **Rule-Based Offline Fallback**
   - A deterministic, category-aware recommendation engine activates
   - Generates contextually appropriate tips based on the user's highest-emission category
   - Pre-seeded with validated, real-world carbon reduction strategies:
     - **Transport**: Public transit, carpooling, route optimization
     - **Diet**: Plant-based meals, reduced meat frequency
     - **Energy**: Thermostat scheduling, cold-water laundry, appliance efficiency

3. **Seamless UX**
   - Users never see error states; they receive recommendations either way
   - An "AI Generated" vs. "Offline Mode" badge indicates the insight source
   - Insights are internally consistent with baseline calculations

### Why This Matters
In production environments, **external API calls fail**. Our implementation ensures the platform remains fully functional while maintaining transparency about AI vs. rule-based recommendations. This is enterprise-grade resilience.

---

## ♿ Accessibility & Privacy First (Zero PII)

### WCAG 2.1 AA Compliance
We've implemented comprehensive accessibility features to serve all users:

#### Skip to Main Content Link
- A hidden "Skip to main content" link appears as the **first focusable element** on keyboard focus
- Uses `sr-only` class for visual hiding; becomes visible on `:focus`
- Directly links to `id="main-content"` to bypass navigation

#### Aria-Live Regions for Status Updates
- Score and action updates wrapped in `aria-live="polite" aria-atomic="true"`
- Screen readers announce carbon savings and daily score changes without interrupting user workflow
- Ensures screen reader users stay informed of real-time dashboard updates

#### Semantic Data Table Fallback
- Recharts donut chart backed by a visually hidden `<table>` using `sr-only` class
- Proper `<caption>`, `<thead>` with `scope="col"`, and `<tbody>` with `scope="row"` attributes
- Provides screen reader users with structured, navigable data representation
- 100% semantic HTML ensures assistive technology compatibility

#### Keyboard Focus States
All interactive elements maintain clear, visible focus indicators:
- `focus:ring-2` with `focus:ring-carbon-leaf` on buttons and links
- `focus:ring-offset-2` for visual separation
- Full keyboard navigation support throughout the entire application

### Zero PII Privacy Guarantee
**Every byte of user data stays on their device:**
- User footprint baselines, action history, and preferences stored exclusively in **LocalStorage**
- Zero PII transmitted to external servers
- The only data sent to Vertex AI/Gemini is:
  - Anonymized baseline emissions (transport kg, diet profile code, energy estimate)
  - Completed action IDs (no personally identifiable information)
- Session state isolated per browser/device
- No tracking pixels, no third-party analytics, no data retention

This design allows users to explore their carbon footprint **without privacy concerns**, making it ideal for deployment in privacy-conscious organizations.

---

## 🧪 Testing & CI

### Vitest Integration
The platform includes comprehensive test coverage for both **AI success paths and offline fallback mechanisms**:

```bash
npm test
```

#### Test Coverage Areas
1. **AI Response Validation**
   - Verifies Gemini responses conform to the strict JSON schema
   - Tests few-shot prompting output quality and category accuracy
   - Validates temperature=0.4 produces consistent, factual estimates

2. **Offline Fallback Testing**
   - Simulates API timeouts and 5xx errors
   - Verifies fallback engine generates appropriate recommendations
   - Ensures rule-based recommendations maintain consistency with baseline calculations

3. **Component-Level Testing**
   - OnboardingCalculator: Baseline calculation accuracy
   - ActionTracker: Live region announcements and score updates
   - CarbonChart: Data accuracy and semantic table generation
   - InsightsPanel: AI vs. fallback mode switching

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Google Cloud Project with Vertex AI API enabled

### Installation & Setup

```bash
# 1. Install dependencies
npm install

# 2. Set up environment variables
# Create .env.local in the project root:
echo "GEMINI_API_KEY=your_api_key_here" > .env.local

# Get your API key from: https://makersuite.google.com/app/apikey

# 3. Run tests
npm test

# 4. Start development server
npm run dev
```

Open `http://localhost:3000` in your browser.

### Production Build
```bash
npm run build
npm start
```

---

## 🐳 Docker Deployment

```bash
# Build image
docker build -t carbon-footprint-mvp .

# Run container (ensure GEMINI_API_KEY is set)
docker run -e GEMINI_API_KEY=your_api_key_here -p 3000:3000 carbon-footprint-mvp
```

---

## 📋 Architecture Overview

### Core Tech Stack
- **Frontend**: Next.js 14 (React 19) + TypeScript
- **AI Integration**: Google Gemini 1.5 Flash via `@google/genai` SDK
- **State Management**: React Context + LocalStorage
- **Visualization**: Recharts with semantic HTML fallbacks
- **Styling**: Tailwind CSS with WCAG AA color contrast ratios
- **Testing**: Vitest + React Testing Library
- **Deployment**: Docker-ready

### Data Flow
```
User Onboarding (Transport/Diet/Energy)
    ↓
LocalStorage (anonymous baseline)
    ↓
Dashboard State Context
    ↓
Daily Action Selection
    ↓
Gemini Insights API (with fallback)
    ↓
AI Response or Rule-Based Recommendations
    ↓
Aria-Live Region Updates
    ↓
Screen Reader + Sighted Users Both Informed
```

---

## 📊 Key Features

- ✅ **Three-step onboarding** calculator for transport, diet, and energy
- ✅ **AI-powered personalized insights** with offline fallback
- ✅ **Real-time dashboard** with emissions breakdown by category
- ✅ **Daily action tracker** with automatic score recalculation
- ✅ **WCAG 2.1 AA accessible** for all users
- ✅ **Zero PII** — fully private, client-side data storage
- ✅ **Enterprise-grade error handling** and resilience
- ✅ **Comprehensive test coverage** for AI and fallback paths

---

## 🎯 Hackathon Highlights: "Prompt War" Submission

This submission demonstrates **production-ready prompt engineering**:

1. **Sophisticated Prompting**: Few-shot examples, structured JSON schemas, temperature tuning
2. **AI Reliability**: 100% fallback coverage; no "AI failure" states visible to users
3. **Privacy Leadership**: Zero PII transmission; regulatory-compliant data handling
4. **Accessibility Excellence**: WCAG 2.1 AA compliance; inclusive design for all users
5. **Test-Driven Reliability**: Comprehensive coverage of AI and fallback paths

---

## 📝 License

MIT
