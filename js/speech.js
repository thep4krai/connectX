/**
 * ConnectX — Speech Module
 * Handles:
 * 1. Browser Text-to-Speech (SpeechSynthesis) for typed & quick-phrase messages
 * 2. Browser Speech-to-Text (Web Speech API) with typed fallback
 */

(function () {
  "use strict";

  const { setMicStatus, showFeedback, addLogEntry } = window.ConnectX;

  // Text-to-Speech DOM
  const quickPhraseButtons = Array.from(document.querySelectorAll(".btn-phrase"));
  const signerInput = document.getElementById("signer-message-input");
  const speakBtn = document.getElementById("speak-message-btn");
  const stopSpeechBtn = document.getElementById("stop-speech-btn");
  const clearSignerBtn = document.getElementById("clear-signer-input-btn");
  const ttsStatusText = document.getElementById("tts-status-text");

  // Speech-to-Text DOM
  const speechSupportNotice = document.getElementById("speech-support-notice");
  const startMicBtn = document.getElementById("start-mic-btn");
  const stopMicBtn = document.getElementById("stop-mic-btn");
  const saveSpeechBtn = document.getElementById("save-speech-btn");
  const clearSpeechBtn = document.getElementById("clear-speech-btn");
  const micFeedback = document.getElementById("mic-feedback");
  const liveCaptionOutput = document.getElementById("live-caption-output");

  // Typed Fallback DOM
  const speakerFallbackForm = document.getElementById("speaker-fallback-form");
  const speakerFallbackInput = document.getElementById("speaker-fallback-input");
  const speakerFallbackFeedback = document.getElementById("speaker-fallback-feedback");

  // -------------------------------------------------------------------------
  // 1. Text-to-Speech (SpeechSynthesis)
  // -------------------------------------------------------------------------
  const ttsSupported = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;

  if (!ttsSupported) {
    showFeedback(
      ttsStatusText,
      "Text-to-Speech is not supported in this browser. Messages will still be added to Conversation History.",
      "error"
    );
    stopSpeechBtn.disabled = true;
  }

  function pickPreferredVoice() {
    if (!ttsSupported) return null;
    const voices = window.speechSynthesis.getVoices();
    return (
      voices.find((v) => v.lang === "en-IN") ||
      voices.find((v) => v.lang.startsWith("en")) ||
      null
    );
  }

  function speakText(rawText, sourceLabel) {
    const text = String(rawText || "").trim();
    if (!text) {
      showFeedback(ttsStatusText, "Please enter a message before speaking.", "error");
      signerInput.focus();
      return false;
    }

    addLogEntry("outgoing", sourceLabel || "Outgoing (Voice)", text);

    if (!ttsSupported) {
      showFeedback(
        ttsStatusText,
        `Added to conversation: "${text}" (audio unavailable in this browser).`,
        "info"
      );
      return true;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const voice = pickPreferredVoice();
      if (voice) {
        utterance.voice = voice;
      }
      utterance.lang = "en-IN";
      utterance.rate = 0.95;

      utterance.onstart = () => {
        showFeedback(ttsStatusText, `Speaking: "${text}"`, "success");
      };
      utterance.onend = () => {
        showFeedback(ttsStatusText, "Voice output ready.", "info");
      };
      utterance.onerror = () => {
        showFeedback(
          ttsStatusText,
          "Could not play audio on this device, but message was added to history.",
          "error"
        );
      };

      window.speechSynthesis.speak(utterance);
    } catch (_) {
      showFeedback(
        ttsStatusText,
        "Speech output failed, but message was added to history.",
        "error"
      );
    }

    return true;
  }

  quickPhraseButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const phrase = button.getAttribute("data-phrase") || button.textContent;
      signerInput.value = phrase;
      speakText(phrase, "Outgoing (Quick Phrase)");
    });
  });

  speakBtn.addEventListener("click", () => {
    const text = signerInput.value;
    if (speakText(text, "Outgoing (Signer / Voice)")) {
      signerInput.value = "";
    }
  });

  signerInput.addEventListener("keydown", (event) => {
    if (event.ctrlKey && event.key === "Enter") {
      event.preventDefault();
      speakBtn.click();
    }
  });

  stopSpeechBtn.addEventListener("click", () => {
    if (ttsSupported) {
      window.speechSynthesis.cancel();
      showFeedback(ttsStatusText, "Voice playback stopped.", "info");
    }
  });

  clearSignerBtn.addEventListener("click", () => {
    signerInput.value = "";
    showFeedback(ttsStatusText, "Message cleared. Voice output ready.", "info");
    signerInput.focus();
  });

  // -------------------------------------------------------------------------
  // 2. Speech-to-Text (Web Speech API)
  // -------------------------------------------------------------------------
  const SpeechRecognitionClass =
    window.SpeechRecognition || window.webkitSpeechRecognition || null;

  let recognition = null;
  let isListening = false;
  let finalTranscript = "";
  let interimTranscript = "";

  function renderCaptions() {
    const combinedFinal = finalTranscript.trim();
    const combinedInterim = interimTranscript.trim();
    const hasText = Boolean(combinedFinal || combinedInterim);

    saveSpeechBtn.disabled = !combinedFinal && !combinedInterim;
    clearSpeechBtn.disabled = !hasText;

    if (!hasText) {
      liveCaptionOutput.textContent = isListening
        ? "Listening... please speak now."
        : "Captions will appear here when listening starts...";
      return;
    }

    liveCaptionOutput.textContent = "";
    if (combinedFinal) {
      liveCaptionOutput.appendChild(document.createTextNode(combinedFinal + " "));
    }
    if (combinedInterim) {
      const span = document.createElement("span");
      span.className = "live-caption-interim";
      span.textContent = combinedInterim;
      liveCaptionOutput.appendChild(span);
    }
  }

  function updateMicButtons(listening) {
    startMicBtn.disabled = listening || !SpeechRecognitionClass;
    stopMicBtn.disabled = !listening;
  }

  if (!SpeechRecognitionClass) {
    startMicBtn.disabled = true;
    stopMicBtn.disabled = true;
    setMicStatus("error", "Speech API unsupported");
    speechSupportNotice.hidden = false;
    speechSupportNotice.innerHTML =
      "<strong>Browser Notice:</strong> Live Speech-to-Text requires Google Chrome or Microsoft Edge. Use the <strong>Typed Message Fallback</strong> below in this browser.";
  } else {
    recognition = new SpeechRecognitionClass();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-IN";

    recognition.onstart = () => {
      isListening = true;
      updateMicButtons(true);
      setMicStatus("on", "Listening for speech...");
      showFeedback(micFeedback, "", "info");
      renderCaptions();
    };

    recognition.onresult = (event) => {
      let nextInterim = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        const transcript = result[0] ? result[0].transcript : "";
        if (result.isFinal) {
          finalTranscript += `${transcript} `;
        } else {
          nextInterim += transcript;
        }
      }
      interimTranscript = nextInterim;
      renderCaptions();
    };

    recognition.onerror = (event) => {
      isListening = false;
      updateMicButtons(false);

      const errorMap = {
        "not-allowed":
          "Microphone permission denied. Allow microphone access in browser settings or use the typed fallback below.",
        "service-not-allowed":
          "Microphone permission blocked by browser settings.",
        "audio-capture":
          "No microphone detected. Check your device settings or use the typed fallback below.",
        "no-speech":
          "No speech detected. Press Start Listening and speak clearly into the mic.",
        network:
          "Speech recognition requires an active connection in this browser. Use the typed fallback below.",
      };

      const friendlyMessage =
        errorMap[event.error] || `Microphone error (${event.error}). Use typed fallback below.`;
      setMicStatus("error", "Microphone unavailable");
      showFeedback(micFeedback, friendlyMessage, "error");
      renderCaptions();
    };

    recognition.onend = () => {
      isListening = false;
      updateMicButtons(false);
      // Keep error status if one was just shown; otherwise return to Off
      if (!micFeedback.classList.contains("is-error")) {
        setMicStatus("off", "Microphone is off");
      }
      renderCaptions();
    };
  }

  startMicBtn.addEventListener("click", () => {
    if (!recognition || isListening) return;
    showFeedback(micFeedback, "Requesting microphone access...", "info");
    try {
      recognition.start();
    } catch (_) {
      showFeedback(
        micFeedback,
        "Could not start microphone. Wait a moment and try again.",
        "error"
      );
    }
  });

  stopMicBtn.addEventListener("click", () => {
    if (!recognition || !isListening) return;
    recognition.stop();
  });

  saveSpeechBtn.addEventListener("click", () => {
    const textToSave = `${finalTranscript} ${interimTranscript}`.trim();
    if (!textToSave) {
      showFeedback(micFeedback, "No spoken text to add yet.", "error");
      return;
    }
    addLogEntry("incoming", "Incoming (Speaker - Voice)", textToSave);
    finalTranscript = "";
    interimTranscript = "";
    renderCaptions();
    showFeedback(micFeedback, "Caption added to Conversation History.", "success");
  });

  clearSpeechBtn.addEventListener("click", () => {
    finalTranscript = "";
    interimTranscript = "";
    renderCaptions();
    showFeedback(micFeedback, "Captions cleared.", "info");
  });

  // -------------------------------------------------------------------------
  // 3. Typed Fallback Form for Speaker
  // -------------------------------------------------------------------------
  speakerFallbackForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const reply = speakerFallbackInput.value.trim();
    if (!reply) {
      showFeedback(
        speakerFallbackFeedback,
        "Please enter a message before sending.",
        "error"
      );
      speakerFallbackInput.focus();
      return;
    }

    addLogEntry("incoming", "Incoming (Speaker - Typed)", reply);
    speakerFallbackInput.value = "";
    showFeedback(
      speakerFallbackFeedback,
      "Reply added to Conversation History.",
      "success"
    );
  });

  window.ConnectXSpeech = {
    speakText,
  };
})();
