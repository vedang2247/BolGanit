# BolGanit

**Voice-first early-maths diagnostic check for Grades 1–3 — built for the "India Runs on Voice" hackathon.**

## 1. What BolGanit Does

BolGanit listens to a child solve three foundational arithmetic and place-value questions aloud (`42 - 17`, `38 + 15`, and tens in `53`) across **8 supported languages** (**Marathi, Hindi, English, Tamil, Telugu, Odia, Bengali, and Gujarati**, including natural **English code-mixing** like `"paintis"`, `"thirty five"`, `"35 nahi 25"`, `"forty wait thirty five"`, or `"35 illai 25"`):

- **Distraction-free child experience**: Plays bundled Marathi (`mr-IN`) / Hindi (`hi-IN`) audio clips or Web Speech TTS (`bcp47` native script with automatic `en-IN` / `en-*` fallback when regional OS voices are missing). Never shows marks, grades, scores, or the word `"wrong"` to the child.
- **One targeted follow-up**: On an unexpected initial answer, asks *"How did you do this?"* once (in the selected language) to capture the child's reasoning—never an open-ended chat.
- **100% deterministic TypeScript engine**: Normalizes regional Unicode digits (`०-९`, `০-৯`, `૦-૯`, `୦-୯`, `௦-௯`, `౦-౯`), `0–99` number words across all 8 languages, and self-correction cues (`nahi`, `illai`, `ledu`, `na`, `nathi`, `no`, `wait`, `sorry`), matching patterns to actionable misconceptions (`subtracted smaller from bigger`, `forgot to carry`, `read ones digit`, or `Unclear, needs teacher`) with zero LLMs or external APIs.
- **Observable Speech Delivery Metrics**: Client-side Web Audio telemetry (`onsetLatencyMs`, `speakingDurationMs`, `midPauseCount`, `ambientNoiseDb`, `audioQuality`, `retryCount`, `selfCorrected`) summarizes *how* a child spoke (`Steady delivery`, `Hesitant / needed extra time`, or `Noisy or unclear audio`) alongside neutral observation pills—observable timing/audio cues only, not a stress or emotional diagnosis.
- **Two-tab Teacher Dashboard (PIN protected)**:
  - **Class Overview & Map**: Live class metrics (`Children Checked`, `Usable Voice Capture`, `Avg Check Time`, `Speech Delivery Cues`), language breakdown badges, question filters (`All | Q1 | Q2 | Q3`), priority-ordered misconception cards with one-line reteach tips, expandable transcripts + local `<audio controls>` playback, and a **View Full Child Report** jump button.
  - **Child Reports (by Roll No.)**: Per-roll report cards with parameter summary strip (`Avg Latency`, `Mid Pauses`, `Total Retries`, `Self-Corrections`, `Audio Quality`), Q1/Q2/Q3 breakdown, transcripts, and audio playback. Finishing Q3 and unlocking Teacher Mode jumps straight to that child's newly completed report.

## 2. Quick Start with Docker

No `.env` file, backend server, or API keys are required.

```bash
docker compose up --build
```

Open **[http://localhost:3000](http://localhost:3000)** in Chrome or Edge. (`nginx.conf` serves `index.html` with `Cache-Control: no-store` so rebuilds always load cleanly.)

To run in development mode locally without Docker:

```bash
npm install
npm run dev
```

## 3. Testing Without a Microphone

Judges can evaluate the complete workflow immediately without speaking into a mic:

1. **Demo Mode**: On the Setup screen, switch on **Demo Mode (7 sample children)** to preload **21 records across Roll Numbers `1`–`7`** (one child each for Marathi, Hindi, Tamil, Telugu, Odia, Bengali, and Gujarati) with varied `SpeechDeliveryMetrics`, all diagnostic tags, and playable local PCM WAV clips into IndexedDB.
2. **Teacher Dashboard (PIN `1234`)**: Tap **Teacher Map (PIN)** and enter **`1234`** (overrideable optionally via `VITE_DEFAULT_TEACHER_PIN`) to inspect both **Class Overview & Map** and **Child Reports (by Roll No.)**.
3. **Typed Fallback**: Inside any child check, tap **Type what the child said** below the mic button (also opens automatically if `SpeechRecognition` or a locale such as `or-IN` is unavailable) and submit digits, Roman words, or native script text (e.g., `"35"` → `"chaar madhun ek gele, teen rahile. Sat madhun don gele, paach rahile"`, or `"thirty five"` → `"four minus one is three, seven minus two is five"`).

## 4. Browser & HTTPS Note

- **Recommended browsers**: **Google Chrome** or **Microsoft Edge** (desktop or Android) for Web Speech `SpeechRecognition` and `speechSynthesis`.
- **HTTPS requirement**: Browsers allow microphone capture and Web Speech API on `http://localhost:3000` over plain HTTP; testing from an Android phone over a remote URL or LAN IP requires serving behind **HTTPS** (e.g., via a local TLS reverse proxy or tunnel).

## 5. Privacy & DPDP Act Alignment

- **Roll numbers only**: BolGanit never collects or stores child names.
- **100% local storage**: All transcripts, tags, delivery metrics, and recorded audio Blobs remain on the device in **IndexedDB** (`bolganit-db`, with an in-memory fallback if storage is restricted).
- **One-tap Delete All**: Both the Setup screen and Teacher Dashboard provide a confirmed **Delete All** action that permanently wipes all local records.
- **Synthetic demo data only**: All preloaded Demo Mode records use synthetic roll numbers (`1`–`7`) and generated PCM WAV tones.

## 6. Running Unit Tests & Checks

```bash
npm test            # Run Vitest suite (normalizer, matcher, teacherAnalytics, featureExtractor, audioCapture, state machine, storage, TTS, STT)
npx tsc --noEmit    # Strict TypeScript check
npm run lint        # Oxlint check
npm run build       # TypeScript project build + Vite production bundle
```
