/**
 * ConnectX — MediaPipe Hands Demo Detector & ISL Reference Library Renderer
 *
 * - Captures local webcam video only (never uploaded or saved).
 * - Renders 21-point hand landmarks with clear tracking status.
 * - Gates Demo Gesture Shortcuts by MediaPipe handedness confidence and pose clarity.
 * - Renders the verified ISL Reference Library with search, category filter,
 *   official external dictionary links, and explicit support badges.
 */

(function () {
  "use strict";

  const { setCameraStatus, showFeedback } = window.ConnectX;
  const {
    OFFICIAL_ISL_RESOURCES,
    ISL_REFERENCE_LIBRARY,
    DEMO_GESTURES,
  } = window.ConnectXSignsData;

  // Camera & Tracking DOM
  const videoEl = document.getElementById("webcam-video");
  const canvasEl = document.getElementById("hand-canvas");
  const canvasCtx = canvasEl.getContext("2d");
  const placeholderEl = document.getElementById("camera-placeholder");
  const handTrackingPill = document.getElementById("hand-tracking-pill");

  const startBtn = document.getElementById("start-camera-btn");
  const stopBtn = document.getElementById("stop-camera-btn");
  const cameraFeedback = document.getElementById("camera-feedback");
  const demoModeToggle = document.getElementById("demo-mode-toggle");
  const recognitionModeBadge = document.getElementById("recognition-mode-badge");

  // Recognition & Confidence DOM
  const detectedLabelEl = document.getElementById("detected-sign-label");
  const confidencePanelEl = document.getElementById("confidence-panel");
  const confidenceValueEl = document.getElementById("confidence-value");
  const confidenceMeterEl = document.getElementById("confidence-meter-bar");
  const progressBarEl = document.getElementById("hold-progress-bar");
  const holdStatusText = document.getElementById("hold-status-text");
  const signerInput = document.getElementById("signer-message-input");

  // Demo Shortcuts & Reference Library DOM
  const guideGrid = document.getElementById("gesture-guide-grid");
  const officialLinksEl = document.getElementById("official-isl-links");
  const referenceGridEl = document.getElementById("isl-reference-grid");
  const searchInputEl = document.getElementById("isl-search-input");
  const filterGroupEl = document.getElementById("isl-filter-group");

  const HOLD_DURATION_MS = 900;
  const COOLDOWN_MS = 1400;
  const MIN_HAND_CONFIDENCE = 0.70;

  let mediaStream = null;
  let handsInstance = null;
  let animationFrameId = null;
  let isCameraRunning = false;
  let isSendingFrame = false;

  let activeCandidate = null;
  let candidateStartTime = 0;
  let lastConfirmedTime = 0;
  let activeCategory = "All";

  // -------------------------------------------------------------------------
  // 1. Demo Shortcut Guide Cards
  // -------------------------------------------------------------------------
  const guideCardMap = new Map();

  function appendPhraseToMessage(phrase) {
    const current = signerInput.value.trim();
    const nextValue = current ? `${current} ${phrase}` : phrase;
    if (nextValue.length <= 500) {
      signerInput.value = nextValue;
    }
  }

  function renderGestureGuide() {
    guideGrid.textContent = "";
    DEMO_GESTURES.forEach((item) => {
      const cardBtn = document.createElement("button");
      cardBtn.type = "button";
      cardBtn.className = "guide-item";
      cardBtn.setAttribute("data-phrase", item.phrase);

      const title = document.createElement("strong");
      title.textContent = item.phrase;

      const hint = document.createElement("span");
      hint.textContent = item.poseHint;

      cardBtn.appendChild(title);
      cardBtn.appendChild(hint);

      cardBtn.addEventListener("click", () => {
        appendPhraseToMessage(item.phrase);
        signerInput.focus();
      });

      guideGrid.appendChild(cardBtn);
      guideCardMap.set(item.phrase, cardBtn);
    });
  }

  function highlightGuideCard(phrase) {
    guideCardMap.forEach((el, key) => {
      el.classList.toggle("is-detected", key === phrase);
    });
  }

  renderGestureGuide();

  // -------------------------------------------------------------------------
  // 2. Verified ISL Reference Library Renderer
  // -------------------------------------------------------------------------
  function renderOfficialResources() {
    officialLinksEl.textContent = "";
    OFFICIAL_ISL_RESOURCES.forEach((resource) => {
      const link = document.createElement("a");
      link.className = "official-link-pill";
      link.href = resource.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.title = resource.description;
      link.textContent = `${resource.name} ↗`;
      officialLinksEl.appendChild(link);
    });
  }

  function renderReferenceLibrary() {
    const query = searchInputEl.value.trim().toLowerCase();
    const filtered = ISL_REFERENCE_LIBRARY.filter((item) => {
      const matchesCategory =
        activeCategory === "All" || item.category === activeCategory;
      const matchesQuery =
        !query ||
        item.phrase.toLowerCase().includes(query) ||
        item.meaning.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });

    referenceGridEl.textContent = "";

    if (filtered.length === 0) {
      const emptyMsg = document.createElement("p");
      emptyMsg.className = "helper-text";
      emptyMsg.textContent = "No matching reference phrases found.";
      referenceGridEl.appendChild(emptyMsg);
      return;
    }

    filtered.forEach((item) => {
      const card = document.createElement("article");
      card.className = "ref-card";

      const header = document.createElement("div");
      header.className = "ref-card-header";

      const title = document.createElement("h3");
      title.className = "ref-phrase";
      title.textContent = item.phrase;

      const cat = document.createElement("span");
      cat.className = "ref-category";
      cat.textContent = item.category;

      header.appendChild(title);
      header.appendChild(cat);

      const meaning = document.createElement("p");
      meaning.className = "ref-meaning";
      meaning.textContent = item.meaning;

      const notes = document.createElement("p");
      notes.className = "ref-notes";
      notes.textContent = item.authenticNotes;

      const badges = document.createElement("div");
      badges.className = "ref-badges";

      const manualBadge = document.createElement("span");
      manualBadge.className = "badge-supported";
      manualBadge.textContent = "Manual & Voice: Supported";

      const camBadge = document.createElement("span");
      camBadge.className = "badge-unsupported";
      camBadge.textContent = "Authentic Camera ISL: Unsupported";

      badges.appendChild(manualBadge);
      badges.appendChild(camBadge);

      const demoNote = document.createElement("p");
      demoNote.className = "ref-demo-note";
      demoNote.textContent = `Demo Shortcut Only: ${item.demoShortcutHint}`;

      const actions = document.createElement("div");
      actions.className = "ref-actions";

      const speakCardBtn = document.createElement("button");
      speakCardBtn.type = "button";
      speakCardBtn.className = "btn btn-primary btn-compact";
      speakCardBtn.textContent = "Speak Phrase";
      speakCardBtn.addEventListener("click", () => {
        if (window.ConnectXSpeech) {
          window.ConnectXSpeech.speakText(item.phrase, "Outgoing (ISL Reference)");
        }
      });

      const extLink = document.createElement("a");
      extLink.className = "btn btn-secondary btn-compact";
      extLink.href = item.referenceUrl;
      extLink.target = "_blank";
      extLink.rel = "noopener noreferrer";
      extLink.textContent = `${item.referenceSource} ↗`;

      actions.appendChild(speakCardBtn);
      actions.appendChild(extLink);

      card.appendChild(header);
      card.appendChild(meaning);
      card.appendChild(notes);
      card.appendChild(badges);
      card.appendChild(demoNote);
      card.appendChild(actions);

      referenceGridEl.appendChild(card);
    });
  }

  searchInputEl.addEventListener("input", renderReferenceLibrary);

  Array.from(filterGroupEl.querySelectorAll(".btn-chip")).forEach((chip) => {
    chip.addEventListener("click", () => {
      activeCategory = chip.getAttribute("data-category") || "All";
      Array.from(filterGroupEl.querySelectorAll(".btn-chip")).forEach((btn) => {
        btn.classList.toggle("is-selected", btn === chip);
      });
      renderReferenceLibrary();
    });
  });

  renderOfficialResources();
  renderReferenceLibrary();

  // -------------------------------------------------------------------------
  // 3. Landmark Geometry, Confidence & Demo Classification
  // -------------------------------------------------------------------------
  function distance2D(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  /**
   * Evaluates 5-finger extension state and checks for ambiguous half-bent joints.
   * Returns { pattern: string, ambiguous: boolean, poseClarity: number }.
   */
  function evaluateFingerPose(landmarks) {
    const wrist = landmarks[0];
    const middleMcp = landmarks[9];
    const palmScale = Math.max(distance2D(wrist, middleMcp), 0.001);

    const thumbTipToPinkyMcp = distance2D(landmarks[4], landmarks[17]);
    const thumbIpToPinkyMcp = distance2D(landmarks[3], landmarks[17]);
    const thumbRatio = thumbTipToPinkyMcp / Math.max(thumbIpToPinkyMcp, 0.001);
    const thumbTipToIndexMcp = distance2D(landmarks[4], landmarks[5]) / palmScale;

    const thumbOpen = thumbRatio > 1.05 && thumbTipToIndexMcp > 0.55;
    const thumbAmbiguous =
      thumbRatio >= 1.0 && thumbRatio <= 1.07 && thumbTipToIndexMcp >= 0.48 && thumbTipToIndexMcp <= 0.6;

    const fingerJoints = [
      [8, 6],   // Index
      [12, 10], // Middle
      [16, 14], // Ring
      [20, 18], // Pinky
    ];

    let ambiguous = thumbAmbiguous;
    let marginSum = Math.min(1, Math.abs(thumbTipToIndexMcp - 0.55) * 3);

    const fingerStates = fingerJoints.map(([tipIdx, pipIdx]) => {
      const tipDist = distance2D(wrist, landmarks[tipIdx]);
      const pipDist = distance2D(wrist, landmarks[pipIdx]);
      const ratio = tipDist / Math.max(pipDist, 0.001);

      if (ratio >= 1.03 && ratio <= 1.13) {
        ambiguous = true;
      }
      marginSum += Math.min(1, Math.abs(ratio - 1.12) * 3);
      return ratio > 1.12 ? "1" : "0";
    });

    const poseClarity = Math.max(0.25, Math.min(1, marginSum / 5));
    return {
      pattern: `${thumbOpen ? "1" : "0"}${fingerStates.join("")}`,
      ambiguous,
      poseClarity,
    };
  }

  function getFingerPattern(landmarks) {
    return evaluateFingerPose(landmarks).pattern;
  }

  function getHandednessConfidence(multiHandedness) {
    if (!Array.isArray(multiHandedness) || multiHandedness.length === 0) {
      return 1;
    }
    const scores = multiHandedness
      .map((item) => (typeof item.score === "number" ? item.score : 1))
      .filter((s) => !Number.isNaN(s));
    if (scores.length === 0) return 1;
    return Math.min(...scores);
  }

  /**
   * Classifies 1 or 2 hands into a DEMO_GESTURES match when confidence is sufficient.
   * Returns { match, confidence, reason } — never guesses on low confidence.
   */
  function classifyDemoGestureWithConfidence(multiHandLandmarks, multiHandedness) {
    if (!multiHandLandmarks || multiHandLandmarks.length === 0) {
      return { match: null, confidence: 0, reason: "no_hand" };
    }

    const handConfidence = getHandednessConfidence(multiHandedness);
    if (handConfidence < MIN_HAND_CONFIDENCE) {
      return { match: null, confidence: handConfidence, reason: "low_confidence" };
    }

    if (multiHandLandmarks.length >= 2) {
      const match = DEMO_GESTURES.find((g) => g.pattern === "TWO_HANDS") || null;
      return { match, confidence: handConfidence, reason: match ? "matched" : "unrecognized" };
    }

    const pose = evaluateFingerPose(multiHandLandmarks[0]);
    const combinedConfidence = Math.min(handConfidence, pose.poseClarity);

    if (pose.ambiguous || combinedConfidence < 0.5) {
      return { match: null, confidence: combinedConfidence, reason: "low_confidence" };
    }

    const match = DEMO_GESTURES.find((g) => g.pattern === pose.pattern) || null;
    return {
      match,
      confidence: combinedConfidence,
      reason: match ? "matched" : "unrecognized",
    };
  }

  function classifyDemoGesture(multiHandLandmarks) {
    return classifyDemoGestureWithConfidence(multiHandLandmarks, []).match;
  }

  // -------------------------------------------------------------------------
  // 4. Demo Mode Toggle & Confidence Readout UI
  // -------------------------------------------------------------------------
  function updateDemoModeBadge() {
    const enabled = demoModeToggle.checked;
    recognitionModeBadge.textContent = enabled
      ? "Demo Mode Active"
      : "Landmark Tracking Only";
  }

  demoModeToggle.addEventListener("change", () => {
    updateDemoModeBadge();
    if (!demoModeToggle.checked) {
      activeCandidate = null;
      candidateStartTime = 0;
      progressBarEl.style.width = "0%";
      holdStatusText.textContent = "Demo Mode Off";
      highlightGuideCard(null);
      if (isCameraRunning) {
        detectedLabelEl.textContent =
          "Authentic camera ISL unsupported — use Quick Phrases or enable Demo Mode";
      }
    } else if (isCameraRunning) {
      holdStatusText.textContent = "Ready";
    }
  });

  updateDemoModeBadge();

  function updateConfidencePanel(visible, confidenceScore) {
    confidencePanelEl.hidden = !visible;
    if (!visible) return;
    const pct = Math.max(0, Math.min(100, Math.round(confidenceScore * 100)));
    confidenceValueEl.textContent = `${pct}%`;
    confidenceMeterEl.style.width = `${pct}%`;
  }

  function resetDetectionUI(labelText, holdText) {
    activeCandidate = null;
    candidateStartTime = 0;
    progressBarEl.style.width = "0%";
    detectedLabelEl.textContent = labelText;
    holdStatusText.textContent = holdText || "Idle";
    highlightGuideCard(null);
  }

  function processDetectionResult(result) {
    const now = performance.now();
    updateConfidencePanel(true, result.confidence);

    if (!demoModeToggle.checked) {
      resetDetectionUI(
        "Hand landmarks active — Authentic camera ISL is not supported",
        "Demo Mode Off"
      );
      return;
    }

    if (!result.match) {
      const msg =
        result.reason === "low_confidence"
          ? "Insufficient confidence — hold hand clearly in view"
          : "Sign not recognized — use Quick Phrases or Type & Speak";
      resetDetectionUI(msg, "Waiting for clear demo pose");
      return;
    }

    const match = result.match;
    highlightGuideCard(match.phrase);
    detectedLabelEl.textContent = `${match.phrase} (Demo Shortcut)`;

    if (now - lastConfirmedTime < COOLDOWN_MS) {
      progressBarEl.style.width = "0%";
      holdStatusText.textContent = "Cooldown...";
      return;
    }

    if (activeCandidate !== match.phrase) {
      activeCandidate = match.phrase;
      candidateStartTime = now;
      progressBarEl.style.width = "10%";
      holdStatusText.textContent = "Hold steady...";
      return;
    }

    const elapsed = now - candidateStartTime;
    const pct = Math.min(100, Math.round((elapsed / HOLD_DURATION_MS) * 100));
    progressBarEl.style.width = `${pct}%`;
    holdStatusText.textContent = `${pct}%`;

    if (elapsed >= HOLD_DURATION_MS) {
      appendPhraseToMessage(match.phrase);
      lastConfirmedTime = now;
      activeCandidate = null;
      candidateStartTime = 0;
      progressBarEl.style.width = "100%";
      holdStatusText.textContent = "Added!";
      detectedLabelEl.textContent = `Added to message: "${match.phrase}"`;
    }
  }

  // -------------------------------------------------------------------------
  // 5. MediaPipe Hands Results & Render Loop
  // -------------------------------------------------------------------------
  function onHandsResults(results) {
    if (!isCameraRunning) return;

    const width = videoEl.videoWidth || 640;
    const height = videoEl.videoHeight || 480;
    if (canvasEl.width !== width || canvasEl.height !== height) {
      canvasEl.width = width;
      canvasEl.height = height;
    }

    canvasCtx.save();
    canvasCtx.clearRect(0, 0, canvasEl.width, canvasEl.height);

    const landmarksList = results.multiHandLandmarks || [];
    if (landmarksList.length > 0) {
      handTrackingPill.textContent = `Hand Tracking: ${landmarksList.length} Hand${
        landmarksList.length > 1 ? "s" : ""
      } Detected`;

      for (const landmarks of landmarksList) {
        if (typeof window.drawConnectors === "function" && window.HAND_CONNECTIONS) {
          window.drawConnectors(canvasCtx, landmarks, window.HAND_CONNECTIONS, {
            color: "#14b8a6",
            lineWidth: 4,
          });
        }
        if (typeof window.drawLandmarks === "function") {
          window.drawLandmarks(canvasCtx, landmarks, {
            color: "#1d4ed8",
            lineWidth: 2,
            radius: 4,
          });
        }
      }

      const result = classifyDemoGestureWithConfidence(
        landmarksList,
        results.multiHandedness
      );
      processDetectionResult(result);
    } else {
      handTrackingPill.textContent = "Hand Tracking: No Hand in Frame";
      updateConfidencePanel(false, 0);
      resetDetectionUI("No hand detected", "Waiting for hand");
    }

    canvasCtx.restore();
  }

  async function initMediaPipeHands() {
    if (handsInstance) return true;
    if (typeof window.Hands !== "function") {
      return false;
    }

    handsInstance = new window.Hands({
      locateFile: (file) =>
        `https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4/${file}`,
    });

    handsInstance.setOptions({
      maxNumHands: 2,
      modelComplexity: 1,
      minDetectionConfidence: 0.65,
      minTrackingConfidence: 0.6,
    });

    handsInstance.onResults(onHandsResults);
    return true;
  }

  async function processFrameLoop() {
    if (!isCameraRunning) return;

    if (handsInstance && videoEl.readyState >= 2 && !isSendingFrame) {
      isSendingFrame = true;
      try {
        await handsInstance.send({ image: videoEl });
      } catch (_) {
        // Ignore transient frame errors during camera shutdown
      } finally {
        isSendingFrame = false;
      }
    }

    animationFrameId = window.requestAnimationFrame(processFrameLoop);
  }

  // -------------------------------------------------------------------------
  // 6. Start & Stop Webcam Controls
  // -------------------------------------------------------------------------
  function mapCameraError(error) {
    const name = error && error.name ? error.name : "";
    if (name === "NotAllowedError" || name === "PermissionDeniedError") {
      return "Camera permission denied. Allow webcam access in your browser settings, or use Quick Expressions.";
    }
    if (name === "NotFoundError" || name === "DevicesNotFoundError") {
      return "No webcam found on this device. Use Quick Expressions, ISL Reference, or Type & Speak.";
    }
    if (name === "NotReadableError" || name === "TrackStartError") {
      return "Camera is currently in use by another application.";
    }
    return "Could not access webcam. Check permissions or use the manual fallback.";
  }

  async function startCamera() {
    if (isCameraRunning) return;

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraStatus("error", "Camera API unavailable");
      handTrackingPill.textContent = "Hand Tracking: Unavailable";
      showFeedback(
        cameraFeedback,
        "Webcam access requires HTTPS or localhost in a modern browser. Use Quick Expressions meanwhile.",
        "error"
      );
      return;
    }

    startBtn.disabled = true;
    showFeedback(cameraFeedback, "Requesting webcam permission...", "info");

    try {
      mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 960 }, height: { ideal: 600 } },
        audio: false,
      });

      videoEl.srcObject = mediaStream;
      await videoEl.play();

      isCameraRunning = true;
      placeholderEl.hidden = true;
      stopBtn.disabled = false;

      const mediaPipeReady = await initMediaPipeHands();
      if (mediaPipeReady) {
        setCameraStatus("on", "Camera active (MediaPipe tracking)");
        handTrackingPill.textContent = "Hand Tracking: Ready";
        showFeedback(
          cameraFeedback,
          "Camera active. Show your hand in frame to track landmarks.",
          "success"
        );
        resetDetectionUI("No hand detected", "Waiting for hand");
        processFrameLoop();
      } else {
        setCameraStatus("on", "Camera active (preview only)");
        handTrackingPill.textContent = "Hand Tracking: Library Offline";
        showFeedback(
          cameraFeedback,
          "Webcam is live, but MediaPipe tracking library could not load (check internet). Use Quick Expressions meanwhile.",
          "error"
        );
        resetDetectionUI("Tracking library unavailable", "Unavailable");
      }
    } catch (error) {
      stopCamera();
      setCameraStatus("error", "Camera unavailable");
      handTrackingPill.textContent = "Hand Tracking: Unavailable";
      showFeedback(cameraFeedback, mapCameraError(error), "error");
    }
  }

  function stopCamera() {
    isCameraRunning = false;

    if (animationFrameId) {
      window.cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }

    if (mediaStream) {
      mediaStream.getTracks().forEach((track) => track.stop());
      mediaStream = null;
    }

    videoEl.srcObject = null;
    canvasCtx.clearRect(0, 0, canvasEl.width, canvasEl.height);
    placeholderEl.hidden = false;

    startBtn.disabled = false;
    stopBtn.disabled = true;
    handTrackingPill.textContent = "Hand Tracking: Off";
    updateConfidencePanel(false, 0);
    setCameraStatus("off", "Camera is off");
    resetDetectionUI("Camera off", "Idle");
  }

  startBtn.addEventListener("click", startCamera);
  stopBtn.addEventListener("click", stopCamera);
  window.addEventListener("beforeunload", stopCamera);

  window.ConnectXSignDetector = {
    getFingerPattern,
    evaluateFingerPose,
    classifyDemoGesture,
    classifyDemoGestureWithConfidence,
  };
})();
