# Future.Tech — UI refresh & next-step ideas

## What changed in this refresh

The current visual direction is a **minimal black-and-violet interaction studio**, based on the reference image: a restrained capsule navigation, spacious centered hero, dotted human-tech artwork, grayscale panels, and small violet/warm highlights. The light-theme toggle remains as an alternate high-contrast reading surface.

Earlier refresh layers also established a science-journal / interactive-museum foundation:

- Warm, low-glare reading surface with deep ink text, teal action color, and a small coral highlight.
- Clearer editorial hierarchy: simpler headings, quieter dividers, more breathing room, and softer card elevation.
- Sticky navigation and primary actions use a consistent shape and color; focus states remain visible.
- The Earthrise scroll sequence remains the cinematic opener, while its HUD treatment is less dominant and the long scroll chapters are shorter.
- Interactive labs and simulations retain dark canvases so game controls, plots, and sensor-style visuals still feel like tools.
- The theme toggle still works; the black reference style is the first-visit default and a softer light palette remains available.
- Reduced-motion preferences are respected in the refreshed layer.

The original `index.html`, `script-v14.js`, and `style-v14.css` are preserved in this folder as the working base; `refresh-theme.css` is layered on top, so the refresh is easy to tune or remove.

## Implemented in the refreshed website

The project now includes the shortened top navigation plus an all-experiences menu, three timed guided routes, a chapter map and reading-time estimates, guided-use disclosures on interactive labs, local activity progress, reduced-motion and larger-text controls, an on-page read-along summary, and sensor-permission reminders. It also adds eleven practice activities: AI decision trade-offs and evidence checking, a toy training-data slider, a quantum probability sample, a robot sensor threshold, a lunar resource budget, a phishing example, future scenarios, a smart-grid balancing model, an optical space-communications model, and a neural-tech consent exercise. These give feedback and reflection prompts; they are labeled as simulations where appropriate.

Classroom additions include a presenter bar with chapter navigation and elapsed time, keyboard chapter shortcuts, a print-friendly activity sheet, lab-specific copy-link controls, and a poll privacy reminder. Every added lab now also has Reset, Save baseline, Compare, a topic-specific hint, keyboard guidance, and (where relevant) preset scenarios. The lab list can be filtered by topic or searched; the reading panel now includes device-local read-aloud voice/speed/playback controls and a comfortable/compact spacing choice. The accessibility panel includes high contrast, simplified effects, larger text, reduced motion, keyboard/touch help, and per-session opt-ins that gate camera, microphone, and gaze features before they can ask the browser for permission. There is no analytics collection or remote progress tracking: learner progress stays in local browser storage. An aggregated outcomes dashboard would need a privacy-reviewed backend and classroom consent plan, so it is intentionally not simulated here.

## Further refinements to make next

1. **Reduce navigation overload.** There are many top-level destinations. Keep 5–7 primary items (Explore, AI, Space, Labs, Games, Timeline, Passport) and place the rest in a searchable “All experiences” menu or command palette. Add an active chapter marker and a visible “Back to top.”
2. **Add a “Choose your path” start screen.** Offer three routes—*I have 3 minutes*, *I want to play*, and *Show me how it works*—then assemble a short, age-appropriate route through the existing sections. Display time estimates and progress.
3. **Use one consistent module pattern.** For every interactive demo, show: a one-line learning goal, controls, keyboard/touch alternative, reset button, “What happened?” explanation, and one real-world application. This helps visitors understand why to try it.
4. **Make the long page skimmable.** Add a chapter index / mini-map, section numbers, read-time estimates, and collapsible “Deep dive” explanations. Keep the 3D/scroll stories as optional feature moments rather than mandatory travel through the whole page.
5. **Add accessible interaction modes.** Provide captions/transcripts for speech, a keyboard-only mode, a “turn off effects” control, plain-language alternatives to eye/hand/voice demos, and clear camera/microphone permission explanations before requesting access.
6. **Strengthen the learning loop.** Put a short question and a “Try it in real life” action at the end of each topic; award Passport progress for reflection or a completed mini-lab, not only clicks. Save progress locally and make reset/export controls explicit.
7. **Make the technology claims verifiable.** Label simulations as *illustrative* vs *live*, add source/date links beside factual claims, and use “what we know / what is experimental” notes for neural interfaces, quantum computing, and lunar infrastructure.
8. **Add feedback that teaches.** Give every quiz answer a brief explanation and source; add hints before reveals, retry states, and a final recap of concepts explored (not just a score).
9. **Design for classroom use.** Add a teacher/presenter mode with timed chapter navigation, a “pause animations” button, audience poll privacy notes, printable activity cards, and a QR/share link to a specific activity.
10. **Improve mobile ergonomics.** Keep the main CTA within thumb reach, enlarge game controls, avoid horizontal card overflow, and make dense nav/search usable one-handed. Test at 320px width and with device text zoom.

## Suggested content additions for this topic

- **AI: how it works + where it fails:** a small supervised-learning sandbox with labeled examples, confidence, and a visible error/bias case.
- **Responsible AI decision cards:** compare a human, AI, and human-plus-AI decision in a medical or spaceflight scenario; ask the visitor to explain the trade-off.
- **Quantum basics:** a measurement / probability activity that explicitly distinguishes a probability visualization from a physical quantum computer.
- **Robotics and sensing:** connect a simulated sensor reading to a robot action; let learners adjust a threshold and see false alarms vs missed events.
- **Space sustainability:** a lunar-base resource budget (water, energy, oxygen, waste) where every choice has a visible consequence.
- **Cyber safety:** a phishing-spotting activity, passphrase feedback that never stores typed secrets, and a short privacy checklist.
- **Future timeline:** scenario cards for 2030/2040 with evidence, uncertainty, and different plausible outcomes—not a single deterministic prediction.

## Suggested success measures

Track only privacy-conscious, aggregated signals: completion rate per learning path, where visitors abandon a long chapter, keyboard/touch success, quiz misconception patterns, and whether visitors can explain one idea afterward. Avoid collecting webcam, microphone, eye-tracking, or neural data unless the feature truly requires it; explain processing and retention before consent.
