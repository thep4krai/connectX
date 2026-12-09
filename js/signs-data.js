/**
 * ConnectX — ISL Reference Library & Demo Gesture Shortcuts
 *
 * STRICT SEPARATION:
 * 1. ISL_REFERENCE_LIBRARY contains verified word meanings, authentic ISL
 *    execution context, genuine institutional reference links, and explicit
 *    live-camera support status.
 * 2. DEMO_GESTURES contains simplified static hand-pose shortcuts for
 *    MediaPipe prototype testing ONLY. They are NOT authentic ISL signs.
 */

(function () {
  "use strict";

  const OFFICIAL_ISL_RESOURCES = [
    {
      name: "ISLRTC Official Portal",
      url: "https://islrtc.nic.in/",
      description: "Indian Sign Language Research & Training Centre (Govt. of India)",
    },
    {
      name: "DEPwD ISL Dictionary",
      url: "https://divyangjan.depwd.gov.in/islrtc/",
      description: "Official digital ISL dictionary portal",
    },
    {
      name: "RKMVERI ISL Portal",
      url: "https://indiansignlanguage.org/",
      description: "Searchable visual ISL dictionary with video demonstrations",
    },
    {
      name: "ISLRTC YouTube Channel",
      url: "https://www.youtube.com/@ISLRTC",
      description: "Official ISL instructional and dictionary videos",
    },
  ];

  const ISL_REFERENCE_LIBRARY = [
    {
      phrase: "Hello",
      category: "Greeting",
      meaning: "Standard greeting to open a conversation.",
      authenticNotes:
        "Authentic ISL greetings use dynamic hand movement combined with friendly facial expression (non-manual marker).",
      manualSupported: true,
      authenticCameraSupported: false,
      demoShortcutHint: "Open Palm (all 5 fingers extended)",
      referenceUrl: "https://divyangjan.depwd.gov.in/islrtc/",
      referenceSource: "DEPwD ISL Dictionary",
    },
    {
      phrase: "Yes",
      category: "Response",
      meaning: "Affirmative confirmation or agreement.",
      authenticNotes:
        "Authentic ISL affirmation pairs manual movement with a clear head nod.",
      manualSupported: true,
      authenticCameraSupported: false,
      demoShortcutHint: "Thumbs Up (only thumb extended)",
      referenceUrl: "https://indiansignlanguage.org/",
      referenceSource: "RKMVERI ISL Portal",
    },
    {
      phrase: "No",
      category: "Response",
      meaning: "Negative response or disagreement.",
      authenticNotes:
        "Authentic ISL negation relies on specific hand movement paired with head-shake non-manual markers.",
      manualSupported: true,
      authenticCameraSupported: false,
      demoShortcutHint: "Index Finger Up",
      referenceUrl: "https://indiansignlanguage.org/",
      referenceSource: "RKMVERI ISL Portal",
    },
    {
      phrase: "Thank You",
      category: "Courtesy",
      meaning: "Expressing gratitude or appreciation.",
      authenticNotes:
        "Authentic ISL gratitude involves motion relative to the chin/face and polite facial expression.",
      manualSupported: true,
      authenticCameraSupported: false,
      demoShortcutHint: "L-Shape (Thumb + Index extended)",
      referenceUrl: "https://divyangjan.depwd.gov.in/islrtc/",
      referenceSource: "DEPwD ISL Dictionary",
    },
    {
      phrase: "Help",
      category: "Urgent",
      meaning: "Requesting assistance or support.",
      authenticNotes:
        "Authentic ISL involves dynamic two-handed interaction and expressive urgency.",
      manualSupported: true,
      authenticCameraSupported: false,
      demoShortcutHint: "Both Hands Raised in Frame",
      referenceUrl: "https://www.youtube.com/@ISLRTC",
      referenceSource: "ISLRTC YouTube",
    },
    {
      phrase: "Stop",
      category: "Urgent",
      meaning: "Asking someone to pause or halt immediately.",
      authenticNotes:
        "Authentic ISL uses firm palm orientation and motion across space.",
      manualSupported: true,
      authenticCameraSupported: false,
      demoShortcutHint: "Closed Fist (all fingers curled)",
      referenceUrl: "https://indiansignlanguage.org/",
      referenceSource: "RKMVERI ISL Portal",
    },
    {
      phrase: "Please",
      category: "Courtesy",
      meaning: "Polite request marker.",
      authenticNotes:
        "Authentic ISL politeness requires motion near the chest/body plus non-manual expression, which hand-only tracking cannot capture.",
      manualSupported: true,
      authenticCameraSupported: false,
      demoShortcutHint: "Two Fingers (Index + Middle)",
      referenceUrl: "https://divyangjan.depwd.gov.in/islrtc/",
      referenceSource: "DEPwD ISL Dictionary",
    },
    {
      phrase: "Sorry",
      category: "Courtesy",
      meaning: "Apology or expressing regret.",
      authenticNotes:
        "Authentic ISL uses circular chest motion and apologetic facial expression.",
      manualSupported: true,
      authenticCameraSupported: false,
      demoShortcutHint: "Three Fingers (Index + Middle + Ring)",
      referenceUrl: "https://islrtc.nic.in/",
      referenceSource: "ISLRTC Portal",
    },
    {
      phrase: "How are you",
      category: "Greeting",
      meaning: "Asking about the other person's well-being.",
      authenticNotes:
        "Multi-word ISL question requiring sequential signs and raised-eyebrow question marker.",
      manualSupported: true,
      authenticCameraSupported: false,
      demoShortcutHint: "Thumb + Pinky Extended",
      referenceUrl: "https://www.youtube.com/@ISLRTC",
      referenceSource: "ISLRTC YouTube",
    },
    {
      phrase: "Goodbye",
      category: "Greeting",
      meaning: "Closing a conversation or parting.",
      authenticNotes:
        "Authentic ISL parting uses dynamic waving/closing motion.",
      manualSupported: true,
      authenticCameraSupported: false,
      demoShortcutHint: "Four Fingers Up (thumb tucked)",
      referenceUrl: "https://indiansignlanguage.org/",
      referenceSource: "RKMVERI ISL Portal",
    },
  ];

  // Simplified static hand-pose shortcuts for MediaPipe demo mode ONLY.
  const DEMO_GESTURES = [
    {
      phrase: "Hello",
      pattern: "11111",
      handsRequired: 1,
      poseHint: "Open Palm (all 5 fingers open)",
    },
    {
      phrase: "Yes",
      pattern: "10000",
      handsRequired: 1,
      poseHint: "Thumbs Up (only thumb open)",
    },
    {
      phrase: "No",
      pattern: "01000",
      handsRequired: 1,
      poseHint: "Index Finger Up",
    },
    {
      phrase: "Stop",
      pattern: "00000",
      handsRequired: 1,
      poseHint: "Closed Fist (all fingers curled)",
    },
    {
      phrase: "Please",
      pattern: "01100",
      handsRequired: 1,
      poseHint: "Two Fingers (Index + Middle)",
    },
    {
      phrase: "Sorry",
      pattern: "01110",
      handsRequired: 1,
      poseHint: "Three Fingers (Index + Middle + Ring)",
    },
    {
      phrase: "Goodbye",
      pattern: "01111",
      handsRequired: 1,
      poseHint: "Four Fingers Up (thumb tucked)",
    },
    {
      phrase: "Thank You",
      pattern: "11000",
      handsRequired: 1,
      poseHint: "L-Shape (Thumb + Index open)",
    },
    {
      phrase: "How are you",
      pattern: "10001",
      handsRequired: 1,
      poseHint: "Thumb + Pinky Extended",
    },
    {
      phrase: "Help",
      pattern: "TWO_HANDS",
      handsRequired: 2,
      poseHint: "Both Hands Raised in View",
    },
  ];

  window.ConnectXSignsData = {
    OFFICIAL_ISL_RESOURCES,
    ISL_REFERENCE_LIBRARY,
    DEMO_GESTURES,
  };
})();
