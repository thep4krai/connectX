/**
 * ConnectX — Core Application Controller
 * Handles accessible tab navigation, accessibility preferences,
 * hardware status badges, chat-style conversation history, and
 * the ISL Reference Library renderer.
 */

(function () {
  "use strict";

  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  const panels = Array.from(document.querySelectorAll('[role="tabpanel"]'));

  const contrastBtn = document.getElementById("toggle-contrast-btn");
  const textSizeBtn = document.getElementById("toggle-text-size-btn");

  const cameraBadge = document.getElementById("camera-status-badge");
  const micBadge = document.getElementById("mic-status-badge");
  const islCameraStateText = document.getElementById("isl-camera-state-text");
  const speechMicStateText = document.getElementById("speech-mic-state-text");

  const conversationLog = document.getElementById("conversation-log");
  const clearLogBtn = document.getElementById("clear-log-btn");

  // -------------------------------------------------------------------------
  // 1. Accessible Tab Navigation (Click + Keyboard Arrows)
  // -------------------------------------------------------------------------
  function activateTab(selectedTab) {
    tabs.forEach((tab) => {
      const isSelected = tab === selectedTab;
      tab.classList.toggle("is-active", isSelected);
      tab.setAttribute("aria-selected", String(isSelected));
      tab.setAttribute("tabindex", isSelected ? "0" : "-1");
    });

    panels.forEach((panel) => {
      const targetId = selectedTab.getAttribute("aria-controls");
      panel.hidden = panel.id !== targetId;
    });
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activateTab(tab));

    tab.addEventListener("keydown", (event) => {
      let nextIndex = null;

      if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        nextIndex = (index + 1) % tabs.length;
      } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        nextIndex = (index - 1 + tabs.length) % tabs.length;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = tabs.length - 1;
      }

      if (nextIndex !== null) {
        event.preventDefault();
        tabs[nextIndex].focus();
        activateTab(tabs[nextIndex]);
      }
    });
  });

  // -------------------------------------------------------------------------
  // 2. Accessibility Controls (High Contrast & Large Text)
  // -------------------------------------------------------------------------
  function setHighContrast(enabled) {
    document.documentElement.setAttribute(
      "data-contrast",
      enabled ? "high" : "standard"
    );
    contrastBtn.setAttribute("aria-pressed", String(enabled));
    contrastBtn.textContent = `High Contrast: ${enabled ? "On" : "Off"}`;
    try {
      localStorage.setItem("connectx-contrast", enabled ? "high" : "standard");
    } catch (_) {
      // Ignore storage errors
    }
  }

  function setLargeText(enabled) {
    document.documentElement.setAttribute(
      "data-text-size",
      enabled ? "large" : "normal"
    );
    textSizeBtn.setAttribute("aria-pressed", String(enabled));
    textSizeBtn.textContent = `Large Text: ${enabled ? "On" : "Off"}`;
    try {
      localStorage.setItem("connectx-text-size", enabled ? "large" : "normal");
    } catch (_) {
      // Ignore storage errors
    }
  }

  contrastBtn.addEventListener("click", () => {
    const isHigh = document.documentElement.getAttribute("data-contrast") === "high";
    setHighContrast(!isHigh);
  });

  textSizeBtn.addEventListener("click", () => {
    const isLarge = document.documentElement.getAttribute("data-text-size") === "large";
    setLargeText(!isLarge);
  });

  try {
    if (localStorage.getItem("connectx-contrast") === "high") {
      setHighContrast(true);
    }
    if (localStorage.getItem("connectx-text-size") === "large") {
      setLargeText(true);
    }
  } catch (_) {
    // Ignore storage access errors
  }

  // -------------------------------------------------------------------------
  // 3. Hardware Status & Inline Feedback Helpers
  // -------------------------------------------------------------------------
  function updateBadge(badgeEl, labelPrefix, state, displayLabel) {
    badgeEl.classList.remove("status-off", "status-on", "status-error");
    badgeEl.classList.add(`status-${state}`);
    const labelSpan = badgeEl.querySelector("span:last-child");
    if (labelSpan) {
      labelSpan.textContent = "";
      labelSpan.appendChild(document.createTextNode(`${labelPrefix}: `));
      const strong = document.createElement("strong");
      strong.textContent = displayLabel;
      labelSpan.appendChild(strong);
    }
  }

  function setCameraStatus(state, message) {
    const badgeLabel =
      state === "on" ? "Active" : state === "error" ? "Unavailable" : "Off";
    updateBadge(cameraBadge, "Camera", state, badgeLabel);
    if (islCameraStateText) {
      islCameraStateText.textContent = message;
    }
  }

  function setMicStatus(state, message) {
    const badgeLabel =
      state === "on" ? "Listening" : state === "error" ? "Unavailable" : "Off";
    updateBadge(micBadge, "Mic", state, badgeLabel);
    if (speechMicStateText) {
      speechMicStateText.textContent = message;
    }
  }

  function showFeedback(element, message, type) {
    if (!element) return;
    element.classList.remove("is-error", "is-success");
    if (!message) {
      element.textContent = "";
      element.hidden = true;
      return;
    }
    if (type === "error") {
      element.classList.add("is-error");
    } else if (type === "success") {
      element.classList.add("is-success");
    }
    element.textContent = message;
    element.hidden = false;
  }

  // -------------------------------------------------------------------------
  // 4. Chat-Style Shared Conversation History
  // -------------------------------------------------------------------------
  function addLogEntry(direction, senderLabel, message) {
    const cleanText = String(message || "").trim();
    if (!cleanText) return;

    const emptyNotice = conversationLog.querySelector(".empty-log-text");
    if (emptyNotice) {
      emptyNotice.remove();
    }

    const isIncoming = direction === "incoming";

    const entry = document.createElement("article");
    entry.className = `log-entry ${isIncoming ? "log-incoming" : "log-outgoing"}`;

    const avatar = document.createElement("div");
    avatar.className = "log-avatar";
    avatar.setAttribute("aria-hidden", "true");
    avatar.textContent = isIncoming ? "V" : "S";

    const bubble = document.createElement("div");
    bubble.className = "log-bubble";

    const meta = document.createElement("div");
    meta.className = "log-meta";

    const senderEl = document.createElement("span");
    senderEl.textContent = senderLabel;

    const timeEl = document.createElement("time");
    timeEl.textContent = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    meta.appendChild(senderEl);
    meta.appendChild(timeEl);

    const body = document.createElement("p");
    body.className = "log-message";
    body.textContent = cleanText;

    bubble.appendChild(meta);
    bubble.appendChild(body);
    entry.appendChild(avatar);
    entry.appendChild(bubble);

    conversationLog.appendChild(entry);
    conversationLog.scrollTop = conversationLog.scrollHeight;
  }

  clearLogBtn.addEventListener("click", () => {
    conversationLog.innerHTML =
      '<p class="empty-log-text">No messages yet. Speak, tap a phrase, type a message, or use Demo Mode to begin a conversation.</p>';
  });

  window.ConnectX = {
    setCameraStatus,
    setMicStatus,
    showFeedback,
    addLogEntry,
  };
})();
