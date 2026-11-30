# BolGanit

**Voice-first early-maths diagnostic check for Grades 1–3 — built for the "India Runs on Voice" hackathon.**

## 1. What BolGanit Does

BolGanit listens to a child solve three foundational arithmetic and place-value questions aloud (`42 - 17`, `38 + 15`, and tens in `53`) in **Marathi** or **Hindi** (including natural **English code-mixing** like `"paintis"`, `"thirty five"`, or `"35 nahi 25"`):

- **Distraction-free child experience**: Speaks questions aloud via Web Speech TTS (with Roman-script `en-IN` fallback if native `mr-IN`/`hi-IN` voices are not installed). Never shows marks, grades, scores, or the word `"wrong"` to the child.
- **One targeted follow-up**: On an unexpected initial answer, asks *"How did you do this?"* once to capture the child's reasoning—never an open-ended chat.
- **100% deterministic TypeScript matcher**: Maps multilingual speech and step-by-step explanations to actionable misconceptions (`subtracted smaller from bigger`, `forgot to carry`, `read ones digit`, or `Unclear, needs teacher`) with zero LLMs or external APIs.
- **Teacher decides**: Behind a 4-digit PIN, the **Class Misconception Map** groups children by misconception priority, surfaces neutral observable cues (no `"anxious"` or diagnostic labels), provides one-line reteach tips, and plays back local audio clips so the teacher always has the final word.

## 2. Quick Start with Docker

No `.env` file, backend server, or API keys are required.

```bash
docker compose up --build
```

Open **[http://localhost:3000](http://localhost:3000)** in Chrome or Edge.

To run in development mode locally without Docker:

```bash
npm install
npm run dev
```

## 3. Testing Without a Microphone

Judges can evaluate the complete workflow immediately without speaking into a mic:

1. **Demo Mode**: On the Setup screen, switch on **Demo Mode (6 sample children)** to preload 18 Marathi & Hindi responses (with playable local WAV audio clips) into IndexedDB.
2. **Teacher Map (PIN `1234`)**: Tap **Teacher Map (PIN)** and enter **`1234`** (overrideable optionally via `VITE_DEFAULT_TEACHER_PIN`) to inspect grouped misconception cards, reteach tips, neutral observation pills, and `<audio controls>` playback.
3. **Typed Fallback**: Inside any child check, tap **Type what the child said** below the mic button (also opens automatically if SpeechRecognition is unsupported or unavailable) and submit digits, Roman words, or Devanagari text (e.g., `"35"` → `"chaar madhun ek gele, teen rahile. Sat madhun don gele, paach rahile"`).

## 4. Browser & HTTPS Note

- **Recommended browsers**: **Google Chrome** or **Microsoft Edge** (desktop or Android) for Web Speech `SpeechRecognition` and `speechSynthesis`.
- **HTTPS requirement**: Browsers allow microphone capture and Web Speech API on `http://localhost:3000` over plain HTTP; testing from an Android phone over a remote URL or LAN IP requires serving behind **HTTPS** (e.g., via a local TLS reverse proxy or tunnel).

## 5. Privacy & DPDP Act Alignment

- **Roll numbers only**: BolGanit never collects or stores child names.
- **100% local storage**: All transcripts, tags, and recorded audio Blobs remain on the device in **IndexedDB** (`bolganit-db`, with an in-memory fallback if storage is restricted).
- **One-tap Delete All**: Both the Setup screen and Teacher Class Map provide a confirmed **Delete All** action that permanently wipes all local records.
- **Synthetic demo data only**: All preloaded Demo Mode records use synthetic roll numbers (`1`–`6`) and generated PCM WAV tones.

## 6. Running Unit Tests & Checks

```bash
npm test            # Run Vitest unit test suite (number normalizer, matcher, storage, TTS, audio capture, state machine)
npx tsc --noEmit    # Strict TypeScript check
npm run lint        # Oxlint check
npm run build       # TypeScript project build + Vite production bundle
```
