# ConnectX — Communication Without Barriers

ConnectX is an accessibility-first, two-way communication web application designed to help a person communicating through **Indian Sign Language (ISL)** (or quick expressions / typed speech) communicate with someone who speaks normally.

Built using pure **HTML, CSS, and JavaScript** with free browser APIs and client-side MediaPipe hand tracking—no backend server, no paid APIs, and no webcam or audio data uploaded or saved.

---

## Features

1. **Mode A — Sign to Speech**
   - **Live Webcam & MediaPipe Hands:** Displays 21-point hand landmarks locally on `<canvas>` with clear hand-tracking status.
   - **Confidence-Gated Demo Shortcut Mode (Toggleable):** Clearly separated from authentic ISL via an explicit **Demo Shortcuts (Not Real ISL)** toggle (`#demo-mode-toggle`). Checks MediaPipe handedness confidence (`>= 0.70`) and pose clarity before accepting a gesture; low-confidence or unrecognized poses never force a word output.
   - **Verified ISL Reference Library:** Searchable & filterable cards for the 10 starter expressions (`Hello`, `Yes`, `No`, `Thank You`, `Help`, `Stop`, `Please`, `Sorry`, `How are you`, `Goodbye`), showing word meanings, authentic ISL context, explicit support badges (`Manual & Voice: Supported` / `Authentic Camera ISL: Unsupported`), 1-tap voice output, and verified links to official Indian Sign Language resources ([ISLRTC](https://islrtc.nic.in/), [DEPwD ISL Dictionary](https://divyangjan.depwd.gov.in/islrtc/), [RKMVERI `indiansignlanguage.org`](https://indiansignlanguage.org/), and [ISLRTC YouTube](https://www.youtube.com/@ISLRTC)).
   - **Manual 1-Tap Quick Expressions & Typed Text-to-Speech:** Always-available fallback using browser `SpeechSynthesis` (`Ctrl + Enter` shortcut supported).

2. **Mode B — Speech to Text**
   - **Live Microphone Captions:** Uses the browser Web Speech API (`SpeechRecognition`, `en-IN`) with **Start Listening**, **Stop Listening**, **Send to Conversation**, and **Clear Captions** controls.
   - **Typed Reply Fallback:** Built-in fallback form for browsers without Speech Recognition support or noisy environments.

3. **Chat-Style Conversation History**
   - Shared conversation feed distinguishing **Signer / Voice Out** (`Outgoing`, blue/teal) and **Speaker / Speech-to-Text** (`Incoming`, green) messages with timestamps and **Clear History**.

4. **Accessibility-First Design**
   - High Contrast mode and Large Text mode persisted in `localStorage`.
   - Semantic HTML, ARIA live regions (`aria-live="polite"`), keyboard tab navigation (`ArrowLeft` / `ArrowRight` / `Home` / `End`), and responsive layout across laptops, tablets, and mobile devices.

---

## Authentic ISL Scope & Technical Assessment

- **Why live camera ISL translation is marked Unsupported:** Authentic ISL recognition (e.g., the 263-class [AI4Bharat INCLUDE](https://github.com/AI4Bharat/INCLUDE) dataset) requires temporal multi-frame sequences combining **BlazePose upper-body pose + both hands** and non-manual facial markers, typically powered by PyTorch Transformer/LSTM models. ConnectX avoids faking ISL recognition from single-frame hand landmarks: static poses are strictly isolated in **Demo Mode**, and the **ISL Reference Library** + **Quick Expressions** + **Type & Speak** guarantee reliable real-world communication.

---

## Local Setup & Running

Webcam and microphone permissions require `localhost` or `https://`:

```powershell
cd "C:\Users\Deepak kumar rai\Desktop\ConnectX"
python -m http.server 8080
```
Open `http://localhost:8080` in **Google Chrome** or **Microsoft Edge**.

*(Or use `npx serve .` or VS Code **Open with Live Server**.)*

---

## Testing Checklist

1. Run `node --check` across all files in `js/`.
2. Verify High Contrast, Large Text, and keyboard tab navigation (`ArrowLeft` / `ArrowRight`).
3. Verify Quick Expressions, Typed Text-to-Speech (`Speak & Send`, `Stop Voice`, `Clear`), and empty-input validation.
4. Verify Speech-to-Text (`Start Listening`, `Stop Listening`, `Send to Conversation`, `Clear Captions`) and Typed Reply Fallback.
5. Verify ISL Reference Library search, category filtering, and external reference links.
6. Verify Camera start/stop, confidence gating, low-confidence rejection, and Demo Mode toggle in Chrome/Edge.

---

## Deployment (Vercel or Netlify)

ConnectX is a 100% static site (< 100 KB, single `main` branch):
- **Vercel:** Import the GitHub repo, keep **Framework Preset** as `Other`, leave **Build Command** empty, set **Output Directory** to `.`, and deploy.
- **Netlify:** Import the GitHub repo, leave **Build command** empty, set **Publish directory** to `.`, and deploy.
