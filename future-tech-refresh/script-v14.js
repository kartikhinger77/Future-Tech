// Small interactions keep the page friendly and easy to explore.
(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pageLoader = document.querySelector(".page-loader");
  if (pageLoader) {
    const hideLoader = () => pageLoader.classList.add("is-done");
    pageLoader.addEventListener("animationend", hideLoader, { once: true });
    window.setTimeout(hideLoader, 1300);
  }
  let fridayAutoSpeakTimer = null;
  const fridayToggle = document.querySelector("#friday-toggle");
  const fridayPanel = document.querySelector("#friday-panel");
  const fridayClose = document.querySelector("#friday-close");
  if (fridayToggle && fridayPanel && fridayClose) {
    const setFridayOpen = open => {
      fridayPanel.hidden = !open;
      fridayToggle.setAttribute("aria-expanded", String(open));
      fridayToggle.setAttribute("aria-label", open ? "Hide Friday's introduction" : "Meet Friday, your technology partner");
      if (!open) fridayToggle.focus({ preventScroll: true });
    };
    fridayToggle.addEventListener("click", () => setFridayOpen(fridayPanel.hidden));
    fridayClose.addEventListener("click", () => setFridayOpen(false));
    fridayPanel.querySelectorAll("a").forEach(link => link.addEventListener("click", () => setFridayOpen(false)));
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && !fridayPanel.hidden) setFridayOpen(false);
    });
  }
  const fridaySpeakButton = document.querySelector("#friday-speak");
  const fridaySpeakLabel = document.querySelector(".friday-speak-label");
  const fridaySpeakIcon = document.querySelector(".friday-speak-icon");
  const fridaySpeechStatus = document.querySelector("#friday-speech-status");
  if (fridaySpeakButton && fridaySpeakLabel && fridaySpeakIcon && fridaySpeechStatus) {
    const speech = window.speechSynthesis;
    const canSpeak = speech && "SpeechSynthesisUtterance" in window;
    if (!canSpeak) {
      fridaySpeakButton.disabled = true;
      fridaySpeechStatus.textContent = "Text-to-speech is not available in this browser.";
    } else {
      const welcome = "Hi, I am Friday, your AI assistant, and I am the fifth partner. The other four are Kartik, Ashrav, Poorab, and Hitansh. I am going to briefly present the website. Ashrav and Kartik will present it to you in detail.";
      let currentUtterance = null;
      const setSpeechState = (speaking, message) => {
        fridaySpeakButton.setAttribute("aria-pressed", String(speaking));
        fridaySpeakButton.setAttribute("aria-label", speaking ? "Stop Friday's introduction" : "Hear Friday's welcome");
        fridaySpeakLabel.textContent = speaking ? "Stop speaking" : "Hear intro";
        fridaySpeakIcon.textContent = speaking ? "■" : "🔊";
        fridaySpeechStatus.textContent = message;
      };
      const speakWelcome = () => {
        currentUtterance = null;
        speech.cancel();
        const utterance = new SpeechSynthesisUtterance(welcome);
        const voices = speech.getVoices();
        const englishVoice = voices.find(voice => voice.lang.toLowerCase() === "en-in") || voices.find(voice => voice.lang.toLowerCase().startsWith("en-")) || voices.find(voice => voice.default);
        utterance.lang = englishVoice?.lang || "en-IN";
        if (englishVoice) utterance.voice = englishVoice;
        utterance.rate = .96;
        utterance.pitch = 1.08;
        utterance.volume = 1;
        currentUtterance = utterance;
        utterance.onstart = () => {
          if (currentUtterance === utterance) setSpeechState(true, "Friday is speaking through your device's voice.");
        };
        utterance.onend = () => {
          if (currentUtterance === utterance) {
            currentUtterance = null;
            setSpeechState(false, "Intro finished. Tap Hear intro to listen again.");
          }
        };
        utterance.onerror = event => {
          if (currentUtterance !== utterance) return;
          currentUtterance = null;
          if (event.error === "canceled" || event.error === "interrupted") {
            setSpeechState(false, "Friday is ready to speak again.");
            return;
          }
          const blocked = event.error === "not-allowed";
          setSpeechState(false, blocked ? "Your browser needs a tap before it can play sound. Press Hear intro." : "Friday couldn't start speaking. Press Hear intro to try again.");
        };
        try {
          speech.speak(utterance);
        } catch {
          currentUtterance = null;
          setSpeechState(false, "Your browser needs a tap before it can play sound. Press Hear intro.");
        }
      };
      fridayAutoSpeakTimer = window.setTimeout(speakWelcome, 700);
      fridaySpeakButton.addEventListener("click", () => {
        window.clearTimeout(fridayAutoSpeakTimer);
        fridayAutoSpeakTimer = null;
        if (currentUtterance && (speech.speaking || speech.pending)) {
          currentUtterance = null;
          speech.cancel();
          setSpeechState(false, "Friday's introduction stopped. Tap Hear intro to play it again.");
        } else {
          speakWelcome();
        }
      });
    }
  }
  const portal = document.querySelector("#friday-portal");
  const portalLaunch = document.querySelector("#friday-portal-launch");
  if (portal && portalLaunch) {
    const destinations = {
      ocean: {
        label: "WORLD 01 · OCEAN SIGNAL",
        title: "The Reefkeepers",
        copy: "Imagine tiny sensors spotting warm water early while careful underwater robots help people protect coral reefs.",
        mission: "Friday’s question: how can a robot help without disturbing sea life?",
        narration: "In one possible future, tiny ocean sensors spot warm water early. Careful underwater robots then help people protect coral reefs without disturbing sea life."
      },
      robots: {
        label: "WORLD 02 · ROBOT SIGNAL",
        title: "Rescue buddies",
        copy: "Picture small rescue robots carrying medicine and supplies through places that are too risky for people to enter first.",
        mission: "Friday’s question: what should a rescue robot always let a human decide?",
        narration: "Imagine rescue robots carrying medicine and supplies through dangerous places. People stay in charge of the important decisions."
      },
      orbit: {
        label: "WORLD 03 · ORBIT SIGNAL",
        title: "The orbital garden",
        copy: "A future space habitat could reuse water, grow fresh food, and use sunlight to power a little garden far from Earth.",
        mission: "Friday’s question: what would you grow first in a garden among the stars?",
        narration: "Imagine a space habitat that reuses water, grows fresh food, and uses sunlight to power a garden orbiting far from Earth."
      },
      city: {
        label: "WORLD 04 · GREEN SIGNAL",
        title: "Sunweave City",
        copy: "Buildings, batteries, and clean energy could work together so a neighborhood wastes less power and stays comfortable.",
        mission: "Friday’s question: where would you save energy in your neighborhood?",
        narration: "Imagine a city where buildings, batteries, and clean energy work together to waste less power and keep people comfortable."
      }
    };
    const worldButtons = [...portal.querySelectorAll(".portal-world")];
    const portalKicker = portal.querySelector("#portal-kicker");
    const portalTitle = portal.querySelector("#portal-world-title");
    const portalCopy = portal.querySelector("#portal-world-copy");
    const portalMission = portal.querySelector("#portal-world-mission");
    const portalCounter = portal.querySelector("#portal-counter");
    const portalProgress = portal.querySelector(".portal-progress");
    const portalProgressBar = portal.querySelector("#portal-progress-bar");
    const portalProgressLabel = portal.querySelector("#portal-progress-label");
    const portalBadge = portal.querySelector("#portal-badge");
    const portalSurprise = portal.querySelector("#portal-surprise");
    const portalClose = portal.querySelector("#portal-close");
    const portalListen = portal.querySelector("#portal-listen");
    const portalListenLabel = portal.querySelector("#portal-listen-label");
    const portalSpeechStatus = portal.querySelector("#portal-speech-status");
    const portalSpeech = window.speechSynthesis;
    const discoveredWorlds = new Set();
    let selectedWorld = null;
    let portalUtterance = null;

    const selectWorld = id => {
      const world = destinations[id];
      if (!world) return;
      selectedWorld = id;
      portal.dataset.activeWorld = id;
      worldButtons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.world === id)));
      portalKicker.textContent = world.label;
      portalTitle.textContent = world.title;
      portalCopy.textContent = world.copy;
      portalMission.textContent = world.mission;
      portalMission.hidden = false;
      portalListen.disabled = !(portalSpeech && "SpeechSynthesisUtterance" in window);
      portalSpeechStatus.textContent = portalListen.disabled ? "Text-to-speech is not available in this browser." : "Ask Friday to tell you this future.";
      if (portalUtterance && portalSpeech) {
        portalUtterance = null;
        portalSpeech.cancel();
        portalListen.setAttribute("aria-pressed", "false");
        portalListenLabel.textContent = "Hear Friday’s story";
      }
      discoveredWorlds.add(id);
      window.futureTechUnlock?.("time");
      const count = discoveredWorlds.size;
      portalCounter.textContent = `${count} / 4`;
      portalProgress.setAttribute("aria-valuenow", String(count));
      portalProgressBar.style.width = `${count * 25}%`;
      portalProgressLabel.textContent = `${count} of 4 future signals found`;
      portalBadge.hidden = count < Object.keys(destinations).length;
    };

    worldButtons.forEach(button => button.addEventListener("click", () => selectWorld(button.dataset.world)));
    portalSurprise.addEventListener("click", () => {
      const choices = Object.keys(destinations).filter(id => id !== selectedWorld);
      const surprise = choices[Math.floor(Math.random() * choices.length)];
      selectWorld(surprise);
    });
    portalLaunch.addEventListener("click", () => { if (!portal.open) portal.showModal(); });
    portalClose.addEventListener("click", () => portal.close());
    portal.addEventListener("click", event => {
      if (event.target === portal) portal.close();
    });
    portal.addEventListener("close", () => {
      if (portalUtterance && portalSpeech) {
        portalUtterance = null;
        portalSpeech.cancel();
        portalListen.setAttribute("aria-pressed", "false");
        portalListenLabel.textContent = "Hear Friday’s story";
      }
      portalLaunch.focus({ preventScroll: true });
    });
    portalListen.addEventListener("click", () => {
      if (!selectedWorld || !portalSpeech || !("SpeechSynthesisUtterance" in window)) return;
      if (portalUtterance && (portalSpeech.speaking || portalSpeech.pending)) {
        portalUtterance = null;
        portalSpeech.cancel();
        portalListen.setAttribute("aria-pressed", "false");
        portalListenLabel.textContent = "Hear Friday’s story";
        portalSpeechStatus.textContent = "Story paused. You can hear it again any time.";
        return;
      }
      const world = destinations[selectedWorld];
      const utterance = new SpeechSynthesisUtterance(`${world.narration} ${world.mission}`);
      const voice = portalSpeech.getVoices().find(item => item.lang.toLowerCase() === "en-in") || portalSpeech.getVoices().find(item => item.lang.toLowerCase().startsWith("en-"));
      utterance.lang = voice?.lang || "en-IN";
      if (voice) utterance.voice = voice;
      utterance.rate = .96;
      utterance.pitch = 1.08;
      utterance.onstart = () => {
        if (portalUtterance === utterance) {
          portalListen.setAttribute("aria-pressed", "true");
          portalListenLabel.textContent = "Stop Friday’s story";
          portalSpeechStatus.textContent = "Friday is narrating this future.";
        }
      };
      utterance.onend = () => {
        if (portalUtterance === utterance) {
          portalUtterance = null;
          portalListen.setAttribute("aria-pressed", "false");
          portalListenLabel.textContent = "Hear Friday’s story";
          portalSpeechStatus.textContent = "Story complete. Choose another world.";
        }
      };
      utterance.onerror = () => {
        if (portalUtterance === utterance) {
          portalUtterance = null;
          portalListen.setAttribute("aria-pressed", "false");
          portalListenLabel.textContent = "Hear Friday’s story";
          portalSpeechStatus.textContent = "Friday couldn't speak. Try the speaker button again.";
        }
      };
      portalUtterance = utterance;
      portalSpeech.cancel();
      try {
        portalSpeech.speak(utterance);
      } catch {
        portalUtterance = null;
        portalListen.setAttribute("aria-pressed", "false");
        portalListenLabel.textContent = "Hear Friday’s story";
        portalSpeechStatus.textContent = "Friday couldn't speak. Try the speaker button again.";
      }
    });
  }
  const fridayTourStart = document.querySelector("#friday-tour-start");
  const fridayTourControls = document.querySelector("#friday-tour-controls");
  const fridayWidget = document.querySelector("#friday-widget");
  if (fridayTourStart && fridayTourControls) {
    const fridayCopy = document.querySelector("#friday-copy");
    const fridayTitle = document.querySelector("#friday-title");
    const fridayModeLabel = document.querySelector("#friday-mode-label");
    const fridayLinks = document.querySelector(".friday-links");
    const fridayPortalLaunch = document.querySelector("#friday-portal-launch");
    const fridayVoiceRow = document.querySelector(".friday-voice-row");
    const tourProgress = document.querySelector("#friday-tour-progress");
    const tourStatus = document.querySelector("#friday-tour-status");
    const tourReplay = document.querySelector("#friday-tour-replay");
    const tourPrev = document.querySelector("#friday-tour-prev");
    const tourNext = document.querySelector("#friday-tour-next");
    const tourEnd = document.querySelector("#friday-tour-end");
    const tourStops = [
      { id: "home", title: "Welcome to Future Tech!", copy: "Hi, I am Friday, your AI assistant and fifth partner. Kartik, Ashrav, Poorab, and Hitansh are the other four. I will briefly present the website. Ashrav and Kartik will present it to you in detail.", speech: "Hi, I am Friday, your AI assistant, and I am the fifth partner. The other four are Kartik, Ashrav, Poorab, and Hitansh. I am going to briefly present the website. Ashrav and Kartik will present it to you in detail. Use Next Stop to follow along, or End Tour whenever you are ready." },
      { id: "ai", title: "First stop: Artificial Intelligence", copy: "Here you’ll see how AI finds patterns, what it can help with, and why people still need to check its answers.", speech: "First, Artificial Intelligence. Explore how computers find patterns, what AI can help with, and why people still need to check its answers." },
      { id: "jarvis", title: "Meet JARVIS, your tech guide", copy: "Ask JARVIS common technology questions or try a project idea. It uses this site’s built-in learning guide, and its matching robot model is in Robot Studio.", speech: "Meet JARVIS, your technology guide. Try a question about computers, AI, or robots. This classroom demo answers from a built-in guide, and JARVIS also has a rotatable 3D robot in Robot Studio." },
      { id: "robots", title: "Next: Robots and automation", copy: "Robots use code, motors, and sensors to help with real tasks. People provide care, ideas, and good judgment.", speech: "Next, Robots and Automation. Robots use code, motors, and sensors to help with useful tasks. People still bring care, ideas, and good judgment." },
      { id: "robot-studio", title: "Now: Build a useful robot", copy: "Choose one of nine rotatable 3D models, pick a classroom job, and build a parts list with safe first steps.", speech: "Welcome to Robot Studio. Drag one of nine 3D robot models to spin it. Then choose a classroom job and build a practical parts list with safe first steps." },
      { id: "cities", title: "Cities, space, and Earth", copy: "Look at ways technology could help people explore space and make communities work better.", speech: "At Space and Earth, explore how technology might help us visit space and make communities healthier and cleaner." },
      { id: "timeline", title: "A quick trip through time", copy: "The timeline connects early computers to the possibilities people may create next.", speech: "The timeline connects early computers to the future. Click a year to stop the glowing marker on that moment." },
      { id: "impact", title: "Benefits and trade-offs", copy: "Compare technology’s advantages and disadvantages for daily life, students, and teachers.", speech: "The Impact section looks at both the helpful and difficult sides of technology in daily life, and for students and teachers." },
      { id: "tech-quiz", title: "Your turn: the Tech Quiz", copy: "Try five fresh random questions about computers, AI, machine learning, and more.", speech: "Ready for a challenge? The Tech Quiz gives you five random questions about computers, AI, machine learning, and more." },
      { id: "missions", title: "Small missions, real life", copy: "Try a practical mini mission, record what happens, and see what you would improve.", speech: "The Missions section turns big ideas into small things you can try safely at home or school." },
      { id: "idea-lab", title: "Invent with the Idea Lab", copy: "Start with a problem you notice and turn it into a helpful, safer invention idea.", speech: "In the Idea Lab, start with a real problem and shape a useful invention, with a short prototype plan." },
      { id: "path-finder", title: "Find a path that fits you", copy: "Pick what you enjoy and see a possible future job, useful skills, and a mini activity.", speech: "Path Finder matches the things you enjoy with a possible technology job and a mini activity to try." },
      { id: "future", title: "Your turn to shape the future", copy: "Notice a small problem, imagine a tool that could help, and improve it with people in mind.", speech: "Notice a small problem, imagine a tool that could help, and make sure it is safe and useful for people." },
      { id: "thank-you", title: "Thank you for listening!", copy: "Thank you for patiently listening to our presentation. Enjoy our dancing cat duo!", speech: "Thank you for patiently listening to our presentation. We hope you enjoyed exploring technology with us. Please enjoy the dancing cat duo. Goodbye from Kartik, Ashrav, Poorab, Hitansh, and Friday!" }
    ];
    const tourSpeech = window.speechSynthesis;
    let tourIndex = 0;
    let tourActive = false;
    let highlightedSection = null;
    let tourUtterance = null;

    const resetTourVoice = () => {
      if (tourUtterance && tourSpeech) {
        tourUtterance = null;
        tourSpeech.cancel();
      }
      tourReplay.setAttribute("aria-pressed", "false");
      tourReplay.textContent = "🔊 Hear this stop";
    };
    const speakTourStop = () => {
      if (!tourSpeech || !("SpeechSynthesisUtterance" in window)) {
        tourStatus.textContent = "Read the captions above; speech is not available in this browser.";
        tourReplay.disabled = true;
        return;
      }
      resetTourVoice();
      const utterance = new SpeechSynthesisUtterance(tourStops[tourIndex].speech);
      const voice = tourSpeech.getVoices().find(item => item.lang.toLowerCase() === "en-in") || tourSpeech.getVoices().find(item => item.lang.toLowerCase().startsWith("en-"));
      utterance.lang = voice?.lang || "en-IN";
      if (voice) utterance.voice = voice;
      utterance.rate = .96;
      utterance.pitch = 1.08;
      tourUtterance = utterance;
      utterance.onstart = () => {
        if (tourUtterance === utterance) {
          tourReplay.setAttribute("aria-pressed", "true");
          tourReplay.textContent = "■ Stop Friday";
          tourStatus.textContent = "Friday is presenting this section.";
        }
      };
      utterance.onend = () => {
        if (tourUtterance === utterance) {
          tourUtterance = null;
          tourReplay.setAttribute("aria-pressed", "false");
          tourReplay.textContent = "↻ Hear this stop again";
          tourStatus.textContent = "Ready for the next stop?";
        }
      };
      utterance.onerror = event => {
        if (tourUtterance !== utterance) return;
        tourUtterance = null;
        tourReplay.setAttribute("aria-pressed", "false");
        tourReplay.textContent = "🔊 Hear this stop";
        tourStatus.textContent = event.error === "not-allowed" ? "Tap Hear this stop to let Friday speak." : "Friday could not speak this stop. You can read the caption above.";
      };
      try {
        tourSpeech.speak(utterance);
      } catch {
        tourUtterance = null;
        tourStatus.textContent = "Tap Hear this stop to let Friday speak.";
      }
    };
    const showTourStop = index => {
      resetTourVoice();
      if (highlightedSection) highlightedSection.classList.remove("friday-presenting");
      tourIndex = index;
      const stop = tourStops[index];
      const section = document.getElementById(stop.id);
      if (section) {
        highlightedSection = section;
        section.classList.add("friday-presenting");
        section.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
      }
      fridayModeLabel.textContent = `PRESENTING · ${String(index + 1).padStart(2, "0")} / ${tourStops.length}`;
      fridayTitle.textContent = stop.title;
      fridayCopy.textContent = stop.copy;
      tourProgress.textContent = `STOP ${String(index + 1).padStart(2, "0")} / ${tourStops.length}`;
      tourPrev.disabled = index === 0;
      tourNext.textContent = index === tourStops.length - 1 ? "Finish tour ✓" : "Next stop →";
      tourStatus.textContent = "Friday is preparing this stop…";
      speakTourStop();
    };
    const finishTour = () => {
      if (!tourActive) return;
      tourActive = false;
      resetTourVoice();
      fridayWidget.classList.remove("is-presenting");
      if (highlightedSection) highlightedSection.classList.remove("friday-presenting");
      highlightedSection = null;
      fridayModeLabel.textContent = "YOUR TECH PARTNER";
      fridayTitle.textContent = "Hey, I’m Friday!";
      fridayCopy.textContent = "I’m your robot presenter. I can guide you through the site, show you 3D robot models, and help you plan a useful classroom project!";
      fridayTourControls.hidden = true;
      fridayTourStart.hidden = false;
      fridayLinks.hidden = false;
      fridayPortalLaunch.hidden = false;
      fridayVoiceRow.hidden = false;
      fridayTourStart.focus({ preventScroll: true });
    };
    fridayTourStart.addEventListener("click", () => {
      window.clearTimeout(fridayAutoSpeakTimer);
      tourSpeech?.cancel();
      tourActive = true;
      fridayWidget.classList.add("is-presenting");
      fridayPanel.hidden = false;
      fridayToggle.setAttribute("aria-expanded", "true");
      fridayToggle.setAttribute("aria-label", "Hide Friday's introduction");
      fridayTourStart.hidden = true;
      fridayLinks.hidden = true;
      fridayPortalLaunch.hidden = true;
      fridayVoiceRow.hidden = true;
      fridayTourControls.hidden = false;
      showTourStop(0);
    });
    tourPrev.addEventListener("click", () => { if (tourIndex > 0) showTourStop(tourIndex - 1); });
    tourNext.addEventListener("click", () => {
      if (tourIndex === tourStops.length - 1) finishTour();
      else showTourStop(tourIndex + 1);
    });
    tourEnd.addEventListener("click", finishTour);
    tourReplay.addEventListener("click", () => {
      if (tourUtterance && tourSpeech?.speaking) {
        resetTourVoice();
        tourStatus.textContent = "Friday stopped speaking. Replay or continue when you're ready.";
      } else speakTourStop();
    });
    fridayClose.addEventListener("click", finishTour);
    fridayToggle.addEventListener("click", () => { if (tourActive && fridayPanel.hidden) finishTour(); });
  }
  const jarvisForm = document.querySelector("#jarvis-form");
  const jarvisMessages = document.querySelector("#jarvis-messages");
  const jarvisInput = document.querySelector("#jarvis-input");
  const jarvisStatus = document.querySelector("#jarvis-status");
  const jarvisNewChat = document.querySelector("#jarvis-new-chat");
  if (jarvisForm && jarvisMessages && jarvisInput && jarvisStatus && jarvisNewChat) {
    const welcome = "Hello! I’m JARVIS, your Future.Tech guide. Ask me about computers, AI, robots, technology history, or a safe project idea.";
    const sendButton = jarvisForm.querySelector("button[type='submit']");
    let replyTimer = null;
    const addMessage = (role, text, extraClass = "") => {
      const message = document.createElement("div");
      message.className = `jarvis-message jarvis-message--${role}${extraClass ? ` ${extraClass}` : ""}`;
      const icon = document.createElement("span");
      icon.className = "jarvis-message-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = role === "assistant" ? "J" : "Y";
      const copy = document.createElement("p");
      copy.textContent = text;
      message.append(icon, copy);
      jarvisMessages.append(message);
      jarvisMessages.scrollTop = jarvisMessages.scrollHeight;
      return message;
    };
    const answerFor = question => {
      const text = question.toLowerCase();
      if (/^(hi|hello|hey|good morning|good afternoon)\b/.test(text)) return "Hi! What would you like to explore: AI, computers, robots, technology history, or a project idea?";
      if (/who are you|your name|are you (a )?chatgpt|live ai|real ai/.test(text)) return "I’m JARVIS, a classroom tech guide. This version uses a small built-in answer library; it isn’t connected to ChatGPT or a live AI service. A real live AI would need a secure server connection.";
      if (/idea|project|invent|prototype|build/.test(text)) return "Project starter: choose one small problem, sketch a tool that could help, show what information goes in and what action comes out, then test the paper model safely. You could try a plant reminder, an energy-saving sign, or a simple obstacle-alert robot.";
      if (/student|teacher|classroom|school|daily life|advantage|disadvantage|impact/.test(text)) return "Technology can help students practise, translate, and explore ideas, and it can help teachers prepare activities. It can also distract, give wrong answers, or expose private information. Check sources, protect personal details, and let people make the important decisions.";
      if (/history|timeline|eniac|arpanet|1946|1969/.test(text)) return "ENIAC, introduced in 1946, showed how electronic computers could handle calculations, though it filled a room. In 1969, UCLA’s first ARPANET message was meant to say LOGIN; the connection stopped after LO. Those steps helped lead toward today’s connected computers.";
      if (/robot|sensor|motor|rover|drone|jarvis bot/.test(text)) return "A robot follows a loop: a sensor notices something, a controller follows its instructions, and a motor or other part acts. Then sensors check what changed. In Robot Studio, choose the JARVIS Bot and drag the model to rotate it. Real robot builds need adult supervision.";
      if (/computer|cpu|processor|memory|storage|binary|bit/.test(text)) return "A computer takes input, follows instructions, uses memory and storage, then gives an output. For example, your quiz click is input, the page checks the answer, and feedback appears on screen. The CPU carries out instructions; storage keeps files for later.";
      if (/machine learning|\bai\b|artificial intelligence|chatgpt/.test(text)) return "AI is software that helps with tasks by finding patterns. Machine learning is one way to build AI: train a model with examples, test it on new examples, and check where it makes mistakes. More data does not guarantee a fair or correct answer, so people should review important results.";
      if (/future|2040|quantum|satellite|space/.test(text)) return "The 2040 timeline is a set of possibilities, not a promise. Future tools might combine AI, robots, satellites, and cleaner energy. People will still need to decide how to protect privacy, share benefits fairly, and check that new tools are safe.";
      if (/quiz|question|test me/.test(text)) return "Try the Tech Quiz for a fresh set of five random questions about computers, AI, machine learning, and technology. After each answer, it explains why the answer matters.";
      return "I can help with AI and machine learning, computer basics, robots, technology history, the impact of tech at school, or a safe project idea. Try one of the question chips, or add one of those topics to your question.";
    };
    jarvisForm.addEventListener("submit", event => {
      event.preventDefault();
      const question = jarvisInput.value.trim();
      if (!question || !sendButton) return;
      addMessage("user", question);
      jarvisInput.value = "";
      jarvisInput.disabled = true;
      sendButton.disabled = true;
      jarvisStatus.textContent = "JARVIS is thinking…";
      const thinking = addMessage("assistant", "JARVIS is thinking…", "jarvis-thinking");
      replyTimer = window.setTimeout(() => {
        thinking.remove();
        addMessage("assistant", answerFor(question));
        jarvisInput.disabled = false;
        sendButton.disabled = false;
        jarvisStatus.textContent = "Reply ready. JARVIS uses the built-in guide and does not send your message to an online AI service.";
        jarvisInput.focus();
        replyTimer = null;
      }, 420);
    });
    jarvisMessages.parentElement.querySelectorAll("[data-jarvis-prompt]").forEach(button => button.addEventListener("click", () => {
      jarvisInput.value = button.dataset.jarvisPrompt;
      jarvisForm.requestSubmit();
    }));
    jarvisNewChat.addEventListener("click", () => {
      window.clearTimeout(replyTimer);
      replyTimer = null;
      jarvisMessages.replaceChildren();
      addMessage("assistant", welcome);
      jarvisInput.disabled = false;
      if (sendButton) sendButton.disabled = false;
      jarvisInput.value = "";
      jarvisStatus.textContent = "Classroom demo: JARVIS answers from a built-in guide, not a live ChatGPT service. Don’t enter private information.";
      jarvisInput.focus();
    });
  }
  document.querySelector("#jarvis-model-link")?.addEventListener("click", () => {
    document.querySelector('.robot-model-choice[data-robot="jarvis"]')?.click();
  });
  const timeline = document.querySelector(".timeline");
  if (timeline) {
    const stops = [...timeline.querySelectorAll(".timeline-year")];
    const items = [...timeline.querySelectorAll(".timeline-item")];
    stops.forEach((stop, selectedIndex) => {
      stop.addEventListener("click", () => {
        const progress = stops.length > 1 ? (selectedIndex / (stops.length - 1)) * 75 : 0;
        timeline.style.setProperty("--timeline-progress", `${progress}%`);
        stops.forEach((button, index) => button.setAttribute("aria-pressed", String(index === selectedIndex)));
        items.forEach((item, index) => item.classList.toggle("is-active", index === selectedIndex));
      });
    });
  }
  const menuButton = document.querySelector(".menu-toggle");
  const menu = document.querySelector(".nav-links");
  const moodButtons = [...document.querySelectorAll(".mood-button")];
  const temperatureControl = document.querySelector("#light-temperature");
  const temperatureValue = document.querySelector("#temperature-value");
  const lightLevelControl = document.querySelector("#light-level");
  const lightLevelValue = document.querySelector("#light-level-value");
  const themeButton = document.querySelector("#theme-toggle");
  const themeIcon = document.querySelector("#theme-toggle-icon");
  const themeLabel = document.querySelector("#theme-toggle-label");
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  let manualMood = false;

  const setTheme = theme => {
    const isDark = theme === "dark";
    document.documentElement.dataset.theme = isDark ? "dark" : "light";
    document.body.dataset.theme = isDark ? "dark" : "light";
    themeButton.setAttribute("aria-pressed", String(isDark));
    themeButton.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} theme`);
    themeLabel.textContent = isDark ? "Light mode" : "Dark mode";
    themeIcon.textContent = isDark ? "☀" : "☾";
    themeColorMeta.setAttribute("content", isDark ? "#050505" : "#f3f2f0");
  };
  try {
    setTheme(localStorage.getItem("future-tech-reference-theme") === "light" ? "light" : "dark");
  } catch {
    setTheme("dark");
  }
  themeButton.addEventListener("click", () => {
    const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    if (!reducedMotion && typeof document.startViewTransition === "function") {
      try {
        const transition = document.startViewTransition(() => setTheme(theme));
        transition.finished.catch(() => {});
      } catch {
        setTheme(theme);
      }
    } else setTheme(theme);
    try { localStorage.setItem("future-tech-reference-theme", theme); } catch { /* Theme still switches for this visit. */ }
  });

  const selectMood = scene => {
    manualMood = scene !== "auto";
    moodButtons.forEach(button => {
      const selected = button.dataset.mood === scene;
      button.classList.toggle("is-active", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    if (manualMood) document.body.dataset.mood = scene;
    else {
      document.body.dataset.mood = "explore";
      highlightSection();
    }
  };
  moodButtons.forEach(button => button.addEventListener("click", () => selectMood(button.dataset.mood)));

  const updateLighting = () => {
    const kelvin = Number(temperatureControl.value);
    const warm = [255, 175, 109];
    const neutral = [255, 231, 187];
    const cool = [85, 217, 255];
    const progress = kelvin <= 3300 ? (kelvin - 2700) / 600 : (kelvin - 3300) / 700;
    const [start, end] = kelvin <= 3300 ? [warm, neutral] : [neutral, cool];
    const color = start.map((channel, index) => Math.round(channel + (end[index] - channel) * progress));
    document.documentElement.style.setProperty("--temperature-color", `rgb(${color.join(" ")})`);
    document.documentElement.style.setProperty("--glow-level", String(Number(lightLevelControl.value) * .0075));
    temperatureValue.value = `${kelvin}K`;
    temperatureValue.textContent = `${kelvin}K`;
    lightLevelValue.value = `${lightLevelControl.value}%`;
    lightLevelValue.textContent = `${lightLevelControl.value}%`;
  };
  temperatureControl.addEventListener("input", updateLighting);
  lightLevelControl.addEventListener("input", updateLighting);
  updateLighting();

  // The Idea Lab assembles a safe starter project from the learner's choices.
  const ideaForm = document.querySelector("#idea-builder");
  if (ideaForm) {
    const ideas = {
      learning: {
        ai: ["Note-to-Quiz Buddy", "An AI turns class notes a student chooses into a short practice quiz and explains tricky words. A teacher can check every suggestion."],
        robot: ["Library Book Rover", "A small wheeled robot follows a marked route to carry returned books to a library desk."],
        sensor: ["Focus Light", "A light sensor brightens a desk lamp when a printed page is hard to see."],
        satellite: ["Sky Science Board", "Students compare public satellite images to spot cloud patterns and study how land changes."]
      },
      energy: {
        ai: ["Power Pattern Coach", "AI compares a classroom’s total electricity readings and flags times when energy use jumps. Staff decide what to change."],
        robot: ["After-Class Energy Rover", "A supervised robot follows a safe hallway route and reports empty rooms where lights are still on."],
        sensor: ["Room-Saver Switch", "A simple room sensor notices when a space is empty and reminds staff to turn off lights."],
        satellite: ["Cool-Block Map", "Public heat maps help a class find the hottest parts of its neighbourhood and suggest where shade trees could help."]
      },
      nature: {
        ai: ["Birdsong Counter", "AI sorts public bird-call recordings so nature helpers can notice which calls are becoming more or less common."],
        robot: ["Garden Water Helper", "A small garden rover checks dry soil and waters planters along a route approved by an adult."],
        sensor: ["Plant Check Station", "Soil-moisture and temperature sensors alert a gardener when young plants may need care."],
        satellite: ["Forest Change Map", "Students compare public satellite images from different dates to spot large changes in forests and habitats."]
      },
      travel: {
        ai: ["Safer Crossing Scout", "AI checks public traffic information to flag busy crossing times. A trusted adult chooses the route."],
        robot: ["Path Patrol Bot", "A small robot rolls along a closed practice path and reports cracks or objects for a person to inspect."],
        sensor: ["Crossing Helper", "A road sensor detects approaching cars and can give people more time to cross without filming anyone."],
        satellite: ["Storm-Smart Planner", "Public satellite weather images help a school spot storms and plan outdoor activities safely."]
      }
    };
    const technologyNames = { ai: "AI", robot: "ROBOTICS", sensor: "SMART SENSORS", satellite: "SATELLITE DATA" };
    const safetyChecks = {
      ai: "A person checks the suggestions. Never enter names, private messages, or passwords.",
      robot: "Add a large stop button and test only with an adult in a clear, safe area.",
      sensor: "Measure the place, not people. Choose simple sensors and avoid cameras or microphones.",
      satellite: "Use public images, check their date, and ask an adult to review the plan."
    };
    const challengeSteps = {
      learning: ["Write down one lesson topic classmates find confusing.", "Ask a classmate if the idea makes the topic easier to understand."],
      energy: ["Choose a light, device, or room where energy might be wasted.", "Estimate whether the change saves power without making a room uncomfortable."],
      nature: ["Pick one plant or habitat you can observe without disturbing it.", "Check that your plan helps local wildlife without disturbing it."],
      travel: ["Sketch a confusing crossing or hallway with a trusted adult.", "Ask an adult to review the plan before anyone tries it."]
    };
    const prototypeSteps = {
      ai: "Try a pattern using three made-up examples, then check every suggestion.",
      robot: "Draw its route and add a large stop button to your sketch.",
      sensor: "Choose one measurement and test two objects or places—never track people.",
      satellite: "Compare two dated public images and note one clear change."
    };
    const result = document.querySelector("#idea-result");
    const challenge = document.querySelector("#idea-challenge");
    const technology = document.querySelector("#idea-technology");
    const problemInput = document.querySelector("#idea-problem");
    const problemCount = document.querySelector("#idea-problem-count");
    const problemFocus = document.querySelector("#idea-problem-focus");
    const problemPreview = document.querySelector("#idea-problem-preview");
    const stepOne = document.querySelector("#idea-step-one");
    const stepTwo = document.querySelector("#idea-step-two");
    const stepThree = document.querySelector("#idea-step-three");
    const copyButton = document.querySelector("#idea-copy");
    const copyStatus = document.querySelector("#idea-copy-status");
    const copyFallback = document.querySelector("#idea-copy-fallback");
    let builds = 0;
    let animationTimer;
    let currentPlan = "";
    problemInput.addEventListener("input", () => {
      problemCount.textContent = `${problemInput.value.length} / ${problemInput.maxLength}`;
    });
    copyButton.addEventListener("click", async () => {
      if (!currentPlan) return;
      try {
        if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
        await navigator.clipboard.writeText(currentPlan);
        copyFallback.hidden = true;
        copyStatus.textContent = "Copied! Paste it into your project notes.";
      } catch {
        copyFallback.value = currentPlan;
        copyFallback.hidden = false;
        copyFallback.focus();
        copyFallback.select();
        copyStatus.textContent = "Plan selected. Press Ctrl+C to copy it, then paste it into your notes.";
      }
    });
    ideaForm.addEventListener("submit", event => {
      event.preventDefault();
      const type = technology.value;
      const [title, description] = ideas[challenge.value][type];
      const problem = problemInput.value.trim().replace(/\s+/g, " ").slice(0, 120);
      const safety = safetyChecks[type];
      const firstStep = problem ? `Set a starting point for this problem: ${problem}` : challengeSteps[challenge.value][0];
      builds += 1;
      document.querySelector("#idea-result-title").textContent = title;
      document.querySelector("#idea-result-description").textContent = description;
      document.querySelector("#idea-result-safety").textContent = safety;
      document.querySelector("#idea-result-tech").textContent = `${technologyNames[type]} · IDEA BUILT`;
      problemFocus.hidden = !problem;
      problemPreview.textContent = problem;
      stepOne.textContent = firstStep;
      stepTwo.textContent = prototypeSteps[type];
      stepThree.textContent = challengeSteps[challenge.value][1];
      document.querySelector("#idea-number").textContent = `IDEA ${String(builds).padStart(2, "0")}`;
      currentPlan = [
        "FUTURE.TECH — PROJECT PLAN",
        `Invention: ${title}`,
        `Problem: ${problem || challenge.options[challenge.selectedIndex].textContent}`,
        `Technology: ${technologyNames[type]}`,
        `How it works: ${description}`,
        "Prototype steps:",
        `1. ${firstStep}`,
        `2. ${prototypeSteps[type]}`,
        `3. ${challengeSteps[challenge.value][1]}`,
        `Safety check: ${safety}`
      ].join("\n");
      copyButton.disabled = false;
      copyFallback.hidden = true;
      copyStatus.textContent = "Plan ready—take it to class or try it with your family.";
      result.classList.remove("is-generating");
      void result.offsetWidth;
      result.classList.add("is-generating");
      window.clearTimeout(animationTimer);
      animationTimer = window.setTimeout(() => result.classList.remove("is-generating"), 600);
    });
  }

  // Match an interest with a technology role and a small, safe activity.
  const pathFinder = document.querySelector("#path-finder");
  if (pathFinder) {
    const paths = {
      space: { field: "SPACE EXPLORATION", role: "Planetary scientist", description: "Studies planets and moons using clues from spacecraft, cameras, and data.", mission: "Compare two public images of Mars and write down one change you notice.", skills: ["Notice patterns", "Ask questions", "Explore data"] },
      build: { field: "ROBOTICS & ENGINEERING", role: "Robotics engineer", description: "Designs and tests robots that can help people with difficult or repetitive jobs.", mission: "Sketch a robot that could carry library books. Add a safe route and a big stop button.", skills: ["Build ideas", "Test safely", "Solve problems"] },
      nature: { field: "TECH FOR NATURE", role: "Conservation technologist", description: "Uses tools like maps and simple sensors to help people care for habitats and wildlife.", mission: "Choose a plant to observe for a week. Record sunlight and rain without disturbing it.", skills: ["Observe nature", "Use evidence", "Care for habitats"] },
      design: { field: "HUMAN-CENTERED DESIGN", role: "Accessibility designer", description: "Makes apps, devices, and places easier for different people to use.", mission: "Redesign one school sign so it is easier to read from far away and by more people.", skills: ["Listen carefully", "Sketch options", "Include people"] }
    };
    const choices = [...pathFinder.querySelectorAll(".path-choice")];
    const result = pathFinder.querySelector("#path-result");
    let animationTimer;
    choices.forEach(button => button.addEventListener("click", () => {
      const path = paths[button.dataset.path];
      if (!path) return;
      choices.forEach(choice => {
        const selected = choice === button;
        choice.classList.toggle("is-active", selected);
        choice.setAttribute("aria-pressed", String(selected));
      });
      pathFinder.querySelector("#path-field").textContent = path.field;
      pathFinder.querySelector("#path-role").textContent = path.role;
      pathFinder.querySelector("#path-description").textContent = path.description;
      pathFinder.querySelector("#path-mission").textContent = path.mission;
      pathFinder.querySelector("#path-skills").replaceChildren(...path.skills.map(skill => {
        const tag = document.createElement("span");
        tag.textContent = skill;
        return tag;
      }));
      result.classList.remove("is-switching");
      void result.offsetWidth;
      result.classList.add("is-switching");
      window.clearTimeout(animationTimer);
      animationTimer = window.setTimeout(() => result.classList.remove("is-switching"), 450);
    }));
  }

  // A session-only mission board makes the reading immediately useful.
  const missionDeck = document.querySelector("#missions");
  if (missionDeck) {
    const missionButtons = [...missionDeck.querySelectorAll(".mission-toggle")];
    const progress = missionDeck.querySelector("#mission-progress");
    const progressBar = missionDeck.querySelector("#mission-progress-bar");
    const progressLabel = missionDeck.querySelector("#mission-progress-label");
    const markAll = missionDeck.querySelector("#mission-mark-all");
    const setMission = (button, completed) => {
      button.setAttribute("aria-pressed", String(completed));
      button.closest(".mission-card").classList.toggle("is-complete", completed);
      button.querySelector("span").textContent = completed ? "Mission tried" : "Mark as tried";
    };
    const updateMissionProgress = () => {
      const done = missionButtons.filter(item => item.getAttribute("aria-pressed") === "true").length;
      const total = missionButtons.length;
      progress.setAttribute("aria-valuenow", String(done));
      progressBar.style.width = `${(done / total) * 100}%`;
      progressLabel.textContent = done === total ? "ALL MISSIONS COMPLETE" : `${done} OF ${total} COMPLETE`;
      if (markAll) {
        markAll.disabled = done === total;
        markAll.querySelector("span").textContent = done === total ? "All missions tried" : "Mark all as tried";
      }
    };
    missionButtons.forEach(button => button.addEventListener("click", () => {
      setMission(button, button.getAttribute("aria-pressed") !== "true");
      updateMissionProgress();
    }));
    markAll?.addEventListener("click", () => {
      missionButtons.forEach(button => setMission(button, true));
      updateMissionProgress();
    });
  }

  // Each round draws five fresh questions from the technology question bank.
  const quizPlay = document.querySelector("#quiz-play");
  if (quizPlay) {
    const questionBank = [
      { question: "Which computer was unveiled in 1946?", answers: ["ENIAC", "Apollo 11", "The first iPhone", "A home laptop"], correct: 0, explanation: "ENIAC was a room-sized electronic computer introduced in 1946." },
      { question: "What were the first two letters sent over ARPANET in 1969?", answers: ["LO", "AI", "OK", "UP"], correct: 0, explanation: "The system stopped before the full word LOGIN arrived, so the first message was LO." },
      { question: "What does a computer's CPU do?", answers: ["Carries out instructions and calculations", "Prints every file", "Connects only to satellites", "Stores every file forever"], correct: 0, explanation: "The central processing unit carries out many of the instructions that make programs work." },
      { question: "Which two digits are used in binary?", answers: ["0 and 1", "1 and 2", "0 and 9", "A and B"], correct: 0, explanation: "Binary represents information using two digits: 0 and 1." },
      { question: "What is an algorithm?", answers: ["A step-by-step set of instructions", "A computer screen", "A kind of battery", "A robot arm"], correct: 0, explanation: "An algorithm is an ordered set of steps for completing a task or solving a problem." },
      { question: "What does an operating system help do?", answers: ["Manage a device's hardware and apps", "Turn every website into a game", "Make a battery last forever", "Replace the internet"], correct: 0, explanation: "An operating system helps a device's hardware and applications work together." },
      { question: "What is RAM mainly used for?", answers: ["Temporary working space while a device is on", "Permanent storage for every photo", "Sending signals to space", "Cooling the screen"], correct: 0, explanation: "RAM holds information a device is using right now; it is temporary working memory." },
      { question: "How does machine learning usually find patterns?", answers: ["By learning from examples in data", "By feeling emotions", "By guessing without any information", "By changing its own computer parts"], correct: 0, explanation: "Machine-learning systems use examples in data to learn patterns and make predictions or suggestions." },
      { question: "What is generative AI designed to do?", answers: ["Create new text, images, or other content from a prompt", "Guarantee every answer is correct", "Read a person's thoughts", "Work without computers or data"], correct: 0, explanation: "Generative AI can make new content based on patterns learned during training, but its results still need checking." },
      { question: "What is a sensible way to use an AI answer for schoolwork?", answers: ["Check it with reliable sources and explain it in your own words", "Assume it is always correct", "Hide where the information came from", "Share your password so it can help more"], correct: 0, explanation: "AI can make mistakes. Check important information and show your own understanding." },
      { question: "What does cloud computing mean?", answers: ["Using internet-connected computers to store or run services", "Saving files only on paper", "Making clouds with a computer", "Using a computer without electricity"], correct: 0, explanation: "Cloud services use remote computers reached over a network to store data or run software." },
      { question: "What is a phishing message trying to do?", answers: ["Trick someone into sharing private information or opening a risky link", "Teach a computer to draw", "Make a screen brighter", "Improve a Wi-Fi signal"], correct: 0, explanation: "Phishing uses fake messages or websites to trick people into giving away information or clicking unsafe links." },
      { question: "What does encryption do to information?", answers: ["Turns it into coded text that needs a key to read", "Deletes it after one minute", "Makes it appear on every screen", "Changes it into a picture"], correct: 0, explanation: "Encryption scrambles information so it is harder for other people to read without the right key." },
      { question: "How do sensors help a robot?", answers: ["They help it detect things around it", "They teach it to feel exactly like a person", "They guarantee it never makes a mistake", "They replace all of its software"], correct: 0, explanation: "Sensors can detect things such as light, distance, touch, or temperature and send that information to a robot's computer." },
      { question: "How can captions make technology more accessible?", answers: ["They show spoken words as text", "They make every video silent", "They automatically fix every fact", "They make a screen larger"], correct: 0, explanation: "Captions display spoken words as text, helping people who are deaf or hard of hearing and people watching without sound." },
      { question: "What helps a phone estimate its location with GPS?", answers: ["Signals from satellites", "A printer cartridge", "A keyboard shortcut", "A computer's wallpaper"], correct: 0, explanation: "GPS receivers use timing information from satellites to estimate a location." },
      { question: "What does a solar panel convert into electricity?", answers: ["Sunlight", "Sound", "Wi-Fi signals", "Computer code"], correct: 0, explanation: "Solar panels convert light from the Sun into electrical energy." },
      { question: "What is a qubit?", answers: ["A basic unit of quantum information", "A tiny robot on Mars", "A faster internet cable", "A type of solar panel"], correct: 0, explanation: "A qubit is a basic unit of quantum information and follows the rules of quantum physics." },
      { question: "How does a 3D printer usually build an object?", answers: ["By adding material in layers", "By carving it from a beam of light only", "By downloading it into the air", "By joining it to a satellite"], correct: 0, explanation: "Many 3D printers build objects layer by layer from materials such as plastic." },
      { question: "What is a web browser mainly for?", answers: ["Opening and navigating websites", "Charging a laptop", "Cleaning a keyboard", "Measuring room temperature"], correct: 0, explanation: "A browser is an app used to open and navigate websites." }
    ];
    const shuffle = items => {
      const shuffled = [...items];
      for (let index = shuffled.length - 1; index > 0; index -= 1) {
        const other = Math.floor(Math.random() * (index + 1));
        [shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]];
      }
      return shuffled;
    };
    const makeQuestionSet = () => shuffle(questionBank).slice(0, 5).map(item => {
      const choices = shuffle(item.answers.map((answer, index) => ({ answer, correct: index === item.correct })));
      return { ...item, answers: choices.map(choice => choice.answer), correct: choices.findIndex(choice => choice.correct) };
    });
    const quizCard = document.querySelector("#tech-quiz-card");
    const questionTitle = document.querySelector("#quiz-question");
    const answers = document.querySelector("#quiz-options");
    const feedback = document.querySelector("#quiz-feedback");
    const nextButton = document.querySelector("#quiz-next");
    const progressLabel = document.querySelector("#quiz-progress-label");
    const progressBar = document.querySelector("#quiz-progress-bar");
    const progress = document.querySelector("#quiz-progress");
    const scoreLabel = document.querySelector("#quiz-score");
    const finish = document.querySelector("#quiz-finish");
    const certificateName = document.querySelector("#certificate-name");
    const certificateRecipient = document.querySelector("#certificate-recipient");
    const certificateScore = document.querySelector("#certificate-score-value");
    const certificateDate = document.querySelector("#certificate-date");
    const updateCertificateName = () => {
      if (certificateName && certificateRecipient) certificateRecipient.textContent = certificateName.value.trim() || "Future Tech Explorer";
    };
    certificateName?.addEventListener("input", updateCertificateName);
    document.querySelector("#certificate-print")?.addEventListener("click", () => window.print());
    let questions = makeQuestionSet();
    let questionIndex = 0;
    let score = 0;
    let answered = false;
    let animationTimer;

    const showQuestion = focusTitle => {
      const item = questions[questionIndex];
      questionTitle.textContent = item.question;
      progressLabel.textContent = `QUESTION ${questionIndex + 1} OF ${questions.length}`;
      progress.setAttribute("aria-valuenow", String(questionIndex + 1));
      progressBar.style.width = `${((questionIndex + 1) / questions.length) * 100}%`;
      feedback.textContent = "Pick an answer to see why it matters.";
      feedback.className = "quiz-feedback";
      nextButton.hidden = true;
      nextButton.textContent = questionIndex === questions.length - 1 ? "See your score →" : "Next question →";
      answered = false;
      answers.replaceChildren();
      item.answers.forEach((answer, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "quiz-answer";
        button.dataset.choice = String(index);
        button.dataset.letter = String.fromCharCode(65 + index);
        button.textContent = answer;
        answers.append(button);
      });
      quizCard.classList.remove("is-changing");
      void quizCard.offsetWidth;
      quizCard.classList.add("is-changing");
      window.clearTimeout(animationTimer);
      animationTimer = window.setTimeout(() => quizCard.classList.remove("is-changing"), 450);
      if (focusTitle) questionTitle.focus({ preventScroll: true });
    };

    answers.addEventListener("click", event => {
      const chosen = event.target.closest("button[data-choice]");
      if (!chosen || answered) return;
      answered = true;
      const item = questions[questionIndex];
      const isCorrect = Number(chosen.dataset.choice) === item.correct;
      if (isCorrect) score += 1;
      answers.querySelectorAll("button").forEach((button, index) => {
        button.disabled = true;
        if (index === item.correct) button.classList.add("is-correct");
        else if (button === chosen) button.classList.add("is-wrong");
      });
      scoreLabel.textContent = `${score} ${score === 1 ? "POINT" : "POINTS"}`;
      feedback.textContent = `${isCorrect ? "That's right! " : `The answer is ${item.answers[item.correct]}. `}${item.explanation}`;
      feedback.classList.add(isCorrect ? "is-right" : "is-wrong");
      window.futureTechSfx?.(isCorrect ? "correct" : "wrong");
      nextButton.hidden = false;
    });

    nextButton.addEventListener("click", () => {
      if (!answered) return;
      if (questionIndex < questions.length - 1) {
        questionIndex += 1;
        showQuestion(true);
        return;
      }
      quizPlay.hidden = true;
      finish.hidden = false;
      progressLabel.textContent = "CHALLENGE COMPLETE";
      progress.setAttribute("aria-valuenow", String(questions.length));
      progressBar.style.width = "100%";
      document.querySelector("#quiz-finish-score").textContent = `${score} / ${questions.length}`;
      document.querySelector("#quiz-finish-title").textContent = score >= 4 ? "Tech explorer!" : score >= 2 ? "Curious thinker!" : "Keep exploring!";
      document.querySelector("#quiz-finish-copy").textContent = `You got ${score} out of ${questions.length}. Every question is a chance to discover something new.`;
      if (certificateScore) certificateScore.textContent = String(score);
      if (certificateDate) certificateDate.textContent = new Intl.DateTimeFormat(undefined, { dateStyle: "long" }).format(new Date());
      if (score >= 3) window.futureTechUnlock?.("quiz");
      window.futureTechSyncScore?.({ quiz: score });
      updateCertificateName();
      window.futureTechRenderCertBadges?.();
      document.querySelector("#quiz-finish-title").focus({ preventScroll: true });
    });

    document.querySelector("#quiz-restart").addEventListener("click", () => {
      questions = makeQuestionSet();
      questionIndex = 0;
      score = 0;
      scoreLabel.textContent = "0 POINTS";
      finish.hidden = true;
      quizPlay.hidden = false;
      showQuestion(true);
    });
    showQuestion(false);
  }

  // The progress line follows the page without slowing down scrolling.
  const progressLine = document.querySelector(".scroll-progress span");
  let progressQueued = false;
  const updateProgress = () => {
    if (progressQueued) return;
    progressQueued = true;
    requestAnimationFrame(() => {
      const pageHeight = document.documentElement.scrollHeight - innerHeight;
      progressLine.style.transform = `scaleX(${pageHeight > 0 ? scrollY / pageHeight : 0})`;
      progressQueued = false;
    });
  };
  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress);
  updateProgress();

  // Native view transitions make chapter changes feel like one continuous scene.
  let transitionBusy = false;
  const moveTo = (target, hash) => {
    const root = document.documentElement;
    const oldScrollMode = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    try {
      window.location.hash = hash;
      target.scrollIntoView({ block: "start" });
    } finally {
      root.style.scrollBehavior = oldScrollMode;
    }
  };
  const animateArrival = (target, backward) => {
    const heading = target.matches(".site-header") ? document.querySelector("#home h1") : target.querySelector("h1, h2");
    if (!heading || typeof heading.animate !== "function" || reducedMotion) return;
    const offset = backward ? -24 : 24;
    const turn = backward ? 2 : -2;
    heading.animate([
      { opacity: .45, filter: "blur(9px)", transform: `perspective(1100px) translate3d(${offset}px, 0, -42px) rotateY(${turn}deg) scale(.985)` },
      { opacity: 1, filter: "blur(0)", transform: "perspective(1100px) translate3d(0, 0, 0) rotateY(0) scale(1)" }
    ], { duration: 560, easing: "cubic-bezier(.2, .8, .2, 1)" });
  };
  document.addEventListener("click", event => {
    const link = event.target.closest("a[href^='#']");
    if (!link || reducedMotion || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;
    if (transitionBusy) { event.preventDefault(); return; }
    event.preventDefault();
    transitionBusy = true;
    const root = document.documentElement;
    const headerBottom = document.querySelector(".site-header")?.getBoundingClientRect().bottom || 0;
    const backward = target.getBoundingClientRect().top < headerBottom;
    root.classList.toggle("is-backward", backward);
    const finish = () => {
      root.classList.remove("is-backward");
      transitionBusy = false;
    };
    const update = () => moveTo(target, link.hash);
    if (typeof document.startViewTransition === "function") {
      try {
        const transition = document.startViewTransition(update);
        transition.finished.then(finish, finish);
      } catch {
        update();
        animateArrival(target, backward);
        window.setTimeout(finish, 580);
      }
    } else {
      update();
      animateArrival(target, backward);
      window.setTimeout(finish, 580);
    }
  });

  // Browser history still gets a directional arrival when the URL changes.
  window.addEventListener("hashchange", event => {
    if (reducedMotion || transitionBusy) return;
    const stops = [document.querySelector("#top"), ...document.querySelectorAll("main > section[id]")];
    const stopIndex = url => {
      const id = new URL(url).hash.slice(1) || "top";
      return stops.indexOf(document.getElementById(id));
    };
    const from = stopIndex(event.oldURL);
    const to = stopIndex(event.newURL);
    if (to >= 0) animateArrival(stops[to], from >= 0 && to < from);
  });

  // A short reveal plays when someone returns to this browser tab.
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible" || reducedMotion || transitionBusy) return;
    const root = document.documentElement;
    root.classList.remove("tab-return");
    void root.offsetWidth;
    root.classList.add("tab-return");
    window.setTimeout(() => root.classList.remove("tab-return"), 650);
  });

  const closeMenu = () => {
    menu.classList.remove("is-open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open menu");
  };

  menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") !== "true";
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    menu.classList.toggle("is-open", isOpen);
  });
  menu.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeMenu();
  });

  // Highlight the section nearest the top of the screen.
  const navLinks = [...document.querySelectorAll(".nav-link")];
  const watchedSections = [...document.querySelectorAll("main > section[id]")];
  const sectionMoods = { home: "explore", ai: "create", jarvis: "create", robots: "robot", "robot-studio": "robot", "code-bot": "robot", "cyber-lab": "dream", "spot-ai": "create", passport: "explore", cities: "dream", timeline: "create", impact: "dream", "tech-quiz": "create", missions: "create", "idea-lab": "create", "path-finder": "explore", future: "explore", "thank-you": "dream" };
  function highlightSection() {
    const current = watchedSections.filter(section => section.getBoundingClientRect().top < innerHeight * 0.4).at(-1);
    navLinks.forEach(link => link.classList.toggle("active", current && link.hash === `#${current.id}`));
    if (current && !manualMood) document.body.dataset.mood = sectionMoods[current.id] || "explore";
  }
  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(highlightSection, { threshold: [0, 0.2, 0.6] });
    watchedSections.forEach(section => sectionObserver.observe(section));
  }

  // Reveal content only when the browser can also reveal it again.
  if (!reducedMotion && "IntersectionObserver" in window) {
    document.documentElement.classList.add("reveal-on");
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach(item => revealObserver.observe(item));
  }

  // Universal 3D card tilt + glare is handled by setup3DScrollAndCards(reducedMotion).

  // The 3D module is optional, so the SVG is always ready as a backup.
  const core = document.querySelector("#future-core");
  const canvas = document.querySelector("#future-canvas");
  const hero = document.querySelector(".hero-visual");
  const pointer = { x: 0, y: 0 };
  if (hero && core && !reducedMotion && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    hero.addEventListener("pointermove", event => {
      const bounds = hero.getBoundingClientRect();
      pointer.x = Math.max(-1, Math.min(1, ((event.clientX - bounds.left) / bounds.width - 0.5) * 2));
      pointer.y = Math.max(-1, Math.min(1, ((event.clientY - bounds.top) / bounds.height - 0.5) * 2));
      core.style.setProperty("--planet-shift-x", `${pointer.x * 12}px`);
      core.style.setProperty("--planet-shift-y", `${pointer.y * 10}px`);
      core.style.setProperty("--stars-shift-x", `${pointer.x * -9}px`);
      core.style.setProperty("--stars-shift-y", `${pointer.y * -7}px`);
    });
    hero.addEventListener("pointerleave", () => {
      pointer.x = 0;
      pointer.y = 0;
      core.style.setProperty("--planet-shift-x", "0px");
      core.style.setProperty("--planet-shift-y", "0px");
      core.style.setProperty("--stars-shift-x", "0px");
      core.style.setProperty("--stars-shift-y", "0px");
    });
  }
  loadFutureCore(core, canvas, hero, reducedMotion, pointer);
  setupRobotStudio(reducedMotion);
  setupHandControls();
  setupVoiceControl();
  setupTipsChatbot();
  setupSoundEngine();
  setupPassport();
  setupCodeBot();
  setupCyberLab();
  setupSpotAI();
  setupPresenterRemote();
  setupEarthriseStage(reducedMotion);
  setupEyeControls();
  setupNeuralEngine(reducedMotion);
  setupQuantumFX(reducedMotion);
  setupTrajectory(reducedMotion);
  setupCommandPalette();
  setupSmartEarthGlobe(reducedMotion);
  setupQubitLab();
  setupHoloDraw();
  setupFaceReactor();
  setupAudienceReactions();
  setupMissionReel(reducedMotion);
  setupLunarBoarding();
  setupAITrainer();
  setupRoverGame();
  setupCipherLab();
  setupLaserComms();
  setupEnergyGrid();
  setupAudioOrb();
  setupBaseDiorama(reducedMotion);
  setupDustShield();
  setupAgenticAI();
  setupDroneSwarm();
  setupPowerBeaming();
  setupLiveStage();
  setupMiniArcade();
  setup3DScrollAndCards(reducedMotion);
})();

async function setupHandControls() {
  const toggle = document.querySelector("#hand-control-toggle");
  const panel = document.querySelector("#hand-control-panel");
  const close = document.querySelector("#hand-control-close");
  const start = document.querySelector("#hand-control-start");
  const stop = document.querySelector("#hand-control-stop");
  const video = document.querySelector("#hand-control-video");
  const cursor = document.querySelector("#hand-control-cursor");
  const cursorBadge = document.querySelector("#hand-cursor-badge");
  const liveBadge = document.querySelector("#hand-live-badge");
  const liveGesture = document.querySelector("#hand-live-gesture");
  const status = document.querySelector("#hand-control-status");
  const label = document.querySelector("#hand-control-label");
  if (!toggle || !panel || !start || !stop || !video || !cursor || !status) return;

  let stream = null;
  let landmarker = null;
  let frameId = 0;
  let session = 0;
  let running = false;

  // Avoid unnecessary DOM mutations when text hasn't changed
  let lastLiveText = "";
  let lastBadgeText = "";
  const setLiveText = text => {
    if (liveGesture && text !== lastLiveText) {
      lastLiveText = text;
      liveGesture.textContent = text;
    }
  };
  const setBadgeText = text => {
    if (cursorBadge && text !== lastBadgeText) {
      lastBadgeText = text;
      cursorBadge.textContent = text;
    }
  };

  const setPanel = open => {
    panel.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
  };

  const stopControls = message => {
    session++;
    running = false;
    document.body.classList.remove("hand-tracking-active");
    if (frameId) cancelAnimationFrame(frameId);
    frameId = 0;
    stream?.getTracks().forEach(track => track.stop());
    stream = null;
    if (landmarker) {
      try { landmarker.close(); } catch { /* Already released */ }
      landmarker = null;
    }
    video.srcObject = null;
    video.hidden = true;
    cursor.hidden = true;
    cursor.classList.remove("is-pinching", "is-hovering", "is-scrolling", "is-paused");
    if (liveBadge) liveBadge.hidden = true;
    toggle.setAttribute("aria-pressed", "false");
    toggle.classList.remove("is-active");
    if (label) label.textContent = "Hand controls";
    start.hidden = false;
    start.disabled = false;
    stop.hidden = true;
    lastLiveText = "";
    lastBadgeText = "";
    status.textContent = message || "Camera is off. Your mouse and keyboard still work normally.";
  };

  const closePanel = () => {
    stopControls();
    setPanel(false);
    toggle.focus({ preventScroll: true });
  };

  toggle.addEventListener("click", () => {
    if (!panel.hidden) closePanel();
    else setPanel(true);
  });
  close?.addEventListener("click", closePanel);
  stop.addEventListener("click", () => stopControls());
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !panel.hidden) closePanel();
  });

  // Map 0.12..0.88 camera zone to 0..1 screen so corners are effortless to reach
  const mapActiveZone = v => Math.max(0, Math.min(1, (v - 0.12) / 0.76));

  start.addEventListener("click", async () => {
    const currentSession = ++session;
    start.disabled = true;
    status.textContent = "Asking for camera permission…";
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("secure-context");
      // 320x240 is 4x lighter than 640x480 and matches MediaPipe's internal input scale
      const camera = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: "user", width: { ideal: 320 }, height: { ideal: 240 }, frameRate: { ideal: 24, max: 30 } }
      });
      if (currentSession !== session) { camera.getTracks().forEach(track => track.stop()); return; }
      stream = camera;
      video.srcObject = stream;
      video.hidden = false;
      await video.play();
      stop.hidden = false;
      status.textContent = "Loading fast hand tracker…";
      const { FilesetResolver, HandLandmarker } = await import("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/vision_bundle.mjs");
      const vision = await FilesetResolver.forVisionTasks("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm");
      const options = {
        baseOptions: {
          modelAssetPath: "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
          delegate: "GPU"
        },
        runningMode: "VIDEO",
        numHands: 1,
        minHandDetectionConfidence: 0.55,
        minTrackingConfidence: 0.55
      };
      try { landmarker = await HandLandmarker.createFromOptions(vision, options); }
      catch { landmarker = await HandLandmarker.createFromOptions(vision, { ...options, baseOptions: { ...options.baseOptions, delegate: "CPU" } }); }
      if (currentSession !== session) { landmarker.close(); landmarker = null; return; }

      running = true;
      document.body.classList.add("hand-tracking-active");
      window.futureTechUnlock?.("hand");
      toggle.setAttribute("aria-pressed", "true");
      toggle.classList.add("is-active");
      if (label) label.textContent = "Hands on";
      if (liveBadge) liveBadge.hidden = false;
      setLiveText("Show one hand to begin…");
      status.textContent = "Ready! Point to aim, pinch to click, open hand to scroll, or make a fist to pause.";

      let lastVideoTime = -1;
      let lastInference = 0;
      let lastTimestamp = 0;
      let lastHitTest = 0;
      let lastClick = 0;
      let wasPinching = false;
      let handVisible = false;
      let cachedHovered = null;

      // Smooth 60fps cursor state
      let targetX = innerWidth * 0.5;
      let targetY = innerHeight * 0.5;
      let smoothX = targetX;
      let smoothY = targetY;
      let scrollSpeed = 0;

      const detectFrame = () => {
        if (!running || currentSession !== session) return;
        const now = performance.now();

        // 1. Run MediaPipe inference at ~20fps (every 48ms) with strict monotonic integer timestamp
        if (video.readyState >= 2 && video.videoWidth > 0 && video.currentTime !== lastVideoTime && now - lastInference > 48) {
          lastVideoTime = video.currentTime;
          lastInference = now;
          lastTimestamp = Math.max(lastTimestamp + 1, Math.round(now));
          let landmarks = null;
          try {
            landmarks = landmarker.detectForVideo(video, lastTimestamp).landmarks?.[0] || null;
          } catch {
            landmarks = null;
          }

          if (landmarks) {
            handVisible = true;
            const wrist = landmarks[0];
            const thumbTip = landmarks[4];
            const indexTip = landmarks[8];
            const middleBase = landmarks[9];

            // Scale pinch threshold to hand size so it works at any distance
            const palmSize = Math.max(0.08, Math.hypot(wrist.x - middleBase.x, wrist.y - middleBase.y));

            const fingerPairs = [[8, 6], [12, 10], [16, 14], [20, 18]];
            let extendedCount = 0;
            let indexUp = false;
            for (let i = 0; i < 4; i++) {
              const [tip, pip] = fingerPairs[i];
              const tipDist = Math.hypot(landmarks[tip].x - wrist.x, landmarks[tip].y - wrist.y);
              const pipDist = Math.hypot(landmarks[pip].x - wrist.x, landmarks[pip].y - wrist.y);
              if (tipDist > pipDist * 1.12) {
                extendedCount++;
                if (i === 0) indexUp = true;
              }
            }

            const isFist = extendedCount === 0;
            const isOpenHand = extendedCount >= 4;
            const pinchRatio = Math.hypot(indexTip.x - thumbTip.x, indexTip.y - thumbTip.y) / palmSize;
            const isPinching = !isOpenHand && !isFist && (wasPinching ? pinchRatio < 0.46 : pinchRatio < 0.34);

            cursor.hidden = false;
            cursor.classList.toggle("is-paused", isFist);
            cursor.classList.toggle("is-scrolling", isOpenHand);
            cursor.classList.toggle("is-pinching", isPinching);

            if (isFist) {
              scrollSpeed = 0;
              wasPinching = false;
              cachedHovered = null;
              cursor.classList.remove("is-hovering");
              setBadgeText("✊");
              setLiveText("✊ Resting (Paused) — open hand or point to resume");
            } else if (isOpenHand) {
              wasPinching = false;
              cachedHovered = null;
              cursor.classList.remove("is-hovering");
              const palmY = middleBase.y;
              if (palmY < 0.38) {
                scrollSpeed = -((0.38 - palmY) / 0.38) * 16;
                setBadgeText("✋ ↑");
                setLiveText("✋ Open hand high — scrolling UP");
              } else if (palmY > 0.62) {
                scrollSpeed = ((palmY - 0.62) / 0.38) * 16;
                setBadgeText("✋ ↓");
                setLiveText("✋ Open hand low — scrolling DOWN");
              } else {
                scrollSpeed = 0;
                setBadgeText("✋");
                setLiveText("✋ Open hand — raise to scroll up, lower to scroll down");
              }
            } else {
              scrollSpeed = 0;
              if (indexUp || isPinching) {
                const normX = mapActiveZone(1 - indexTip.x);
                const normY = mapActiveZone(indexTip.y);
                targetX = Math.max(8, Math.min(innerWidth - 8, normX * innerWidth));
                targetY = Math.max(8, Math.min(innerHeight - 8, normY * innerHeight));
              }

              // Throttle expensive elementFromPoint() hit-tests to every 90ms (or immediately on pinch)
              if (isPinching || now - lastHitTest > 90) {
                lastHitTest = now;
                cachedHovered = document.elementFromPoint(smoothX, smoothY)?.closest("button, a, input, textarea, select, summary, [role='button']") || null;
              }
              cursor.classList.toggle("is-hovering", Boolean(cachedHovered && !cachedHovered.disabled));

              if (isPinching) {
                setBadgeText("👌");
                if (window.futureTechAirDraw?.(smoothX, smoothY, true)) {
                  setLiveText("🎨 Air-Drawing hologram with hand pinch!");
                  wasPinching = true;
                } else if (!wasPinching && now - lastClick > 480) {
                  if (cachedHovered && !cachedHovered.disabled) {
                    cachedHovered.focus?.({ preventScroll: true });
                    cachedHovered.click();
                    lastClick = now;
                    const name = cachedHovered.getAttribute("aria-label") || cachedHovered.textContent.trim().slice(0, 36) || "item";
                    setLiveText(`👌 Clicked: ${name}`);
                    status.textContent = `Clicked "${name}".`;
                  } else {
                    setLiveText("👌 Pinched — aim at a button first");
                  }
                }
              } else {
                window.futureTechAirDraw?.(smoothX, smoothY, false);
                setBadgeText(cachedHovered ? "👆 Ready" : "👆");
                setLiveText(cachedHovered
                  ? "👆 On a button — pinch thumb & finger to click!"
                  : "👆 Pointing — move your index finger to aim");
              }
              wasPinching = isPinching;
            }
          } else {
            handVisible = false;
            scrollSpeed = 0;
            wasPinching = false;
            cachedHovered = null;
            cursor.hidden = true;
            cursor.classList.remove("is-pinching", "is-hovering", "is-scrolling", "is-paused");
            setLiveText("No hand seen — hold one hand up to the camera");
          }
        }

        // 2. Silky 60fps GPU cursor glide & instant per-frame scroll (no smooth-scroll conflict!)
        if (handVisible) {
          const dx = targetX - smoothX;
          const dy = targetY - smoothY;
          const dist = Math.hypot(dx, dy);
          const lerp = dist > 90 ? 0.34 : dist > 18 ? 0.22 : 0.14;
          smoothX += dx * lerp;
          smoothY += dy * lerp;
          cursor.style.setProperty("--cx", `${smoothX.toFixed(1)}px`);
          cursor.style.setProperty("--cy", `${smoothY.toFixed(1)}px`);
          window.futureTechRoverSteer?.(smoothX, smoothY, "HAND CONTROLS");
          window.futureTechDustSweep?.(smoothX, smoothY);

          if (Math.abs(scrollSpeed) > 0.4) {
            window.scrollBy({ top: scrollSpeed, behavior: "instant" });
          }
        }

        frameId = requestAnimationFrame(detectFrame);
      };
      detectFrame();
    } catch (error) {
      const message = error?.name === "NotAllowedError" || error?.name === "PermissionDeniedError"
        ? "Camera permission was blocked. Allow camera access in your browser bar, then try again."
        : error?.name === "NotFoundError"
          ? "No camera found. You can still use mouse, keyboard, or Voice Control."
          : error?.message === "secure-context"
            ? "Hand controls need HTTPS or localhost (like VS Code Live Server)."
            : "Hand tracking couldn't load. Check your internet connection and try again.";
      stopControls(message);
    }
  });
}

async function loadFutureCore(core, canvas, hero, reducedMotion, pointer) {
  try {
    const THREE = await import("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js");
    const scene = new THREE.Scene();
    // A square camera keeps the scene balanced on phones and laptops.
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 50);
    camera.position.z = 5.1;
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));

    // The bright heart sits inside a thin, many-sided crystal.
    const coreGroup = new THREE.Group();
    const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(1.12, 1), new THREE.MeshBasicMaterial({ color: 0x9cefff, wireframe: true, transparent: true, opacity: 0.78 }));
    const heart = new THREE.Mesh(new THREE.SphereGeometry(0.54, 32, 24), new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.75 }));
    const ringOne = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.012, 8, 120), new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.8 }));
    const ringTwo = new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.009, 8, 120), new THREE.MeshBasicMaterial({ color: 0xb47cff, transparent: true, opacity: 0.72 }));
    ringOne.rotation.set(0.8, 0.4, -0.45);
    ringTwo.rotation.set(1.4, -0.3, 0.55);
    coreGroup.add(shell, heart, ringOne, ringTwo);
    scene.add(coreGroup);

    // Tiny points make a soft star field around the center.
    const points = new Float32Array(180 * 3);
    for (let i = 0; i < points.length; i += 3) {
      points[i] = (Math.random() - 0.5) * 4.5;
      points[i + 1] = (Math.random() - 0.5) * 4.5;
      points[i + 2] = (Math.random() - 0.5) * 2;
    }
    const particleShape = new THREE.BufferGeometry();
    particleShape.setAttribute("position", new THREE.BufferAttribute(points, 3));
    const particles = new THREE.Group();
    particles.add(new THREE.Points(particleShape, new THREE.PointsMaterial({ color: 0xb7f7ff, size: 0.022, transparent: true, opacity: 0.8 })));
    scene.add(particles);

    let visible = false;
    let frameQueued = false;
    let spin = 0;
    const resize = () => {
      const size = core.clientWidth;
      renderer.setSize(size, size, false);
      camera.aspect = 1;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    };
    const draw = () => {
      if (!visible || reducedMotion || frameQueued) return;
      frameQueued = true;
      requestAnimationFrame(() => {
        frameQueued = false;
        if (!visible) return;
        if (document.hidden || document.body.classList.contains('hand-tracking-active')) { setTimeout(draw, 250); return; }
        // The ringed planet follows the pointer while the star field drifts the other way.
        spin += 0.0018;
        coreGroup.rotation.y = spin + pointer.x * 0.28;
        coreGroup.rotation.x += (pointer.y * 0.18 - coreGroup.rotation.x) * 0.055;
        coreGroup.position.x += (pointer.x * 0.14 - coreGroup.position.x) * 0.045;
        coreGroup.position.y += (-pointer.y * 0.11 - coreGroup.position.y) * 0.045;
        particles.position.x += (-pointer.x * 0.2 - particles.position.x) * 0.035;
        particles.position.y += (pointer.y * 0.17 - particles.position.y) * 0.035;
        ringOne.rotation.z += 0.0015;
        ringTwo.rotation.y += 0.001;
        particles.rotation.y -= 0.0005;
        renderer.render(scene, camera);
        draw();
      });
    };
    // Reduced motion shows one still frame with no mouse response.
    if (!reducedMotion) {
      if ("ResizeObserver" in window) new ResizeObserver(resize).observe(core);
      else window.addEventListener("resize", resize);
    }
    resize();
    core.classList.add("is-live");
    // The observer stops the animation loop while the hero is off screen.
    if ("IntersectionObserver" in window && !reducedMotion) {
      new IntersectionObserver(entries => {
        visible = entries[0].isIntersecting;
        if (visible) draw();
      }, { threshold: 0.05 }).observe(core);
    } else if (!reducedMotion) {
      visible = true;
      draw();
    }
  } catch {
    // If WebGL or the CDN is unavailable, leave the static SVG in place.
  }
}

async function setupRobotStudio(reducedMotion) {
  const stage = document.querySelector("#robot-stage");
  const canvas = document.querySelector("#robot-canvas");
  const fallback = document.querySelector("#robot-viewer-fallback");
  const viewerStatus = document.querySelector("#robot-viewer-status");
  const stageLabel = document.querySelector("#robot-stage-label");
  const modelButtons = [...document.querySelectorAll(".robot-model-choice")];
  const missionName = document.querySelector("#robot-mission-name");
  const missionSummary = document.querySelector("#robot-mission-summary");
  const buildButton = document.querySelector("#robot-build-plan");
  const buildResult = document.querySelector("#robot-build-result");
  const builderStatus = document.querySelector("#robot-builder-status");
  if (!stage || !canvas || !fallback || !viewerStatus || !modelButtons.length || !buildButton || !buildResult) return;

  const projects = {
    garden: {
      model: "PLANT ROVER", title: "Care for a class plant", summary: "Notice when a classroom plant needs water without leaving electronics near the water.",
      planTitle: "Plant-care rover", description: "A small rover checks soil and reminds the class when a planter may need care.",
      parts: ["Low-voltage rover or cardboard base", "Soil-moisture sensor", "LED or buzzer for a reminder"],
      steps: ["Test the sensor in dry and damp soil.", "Record readings for one school week.", "Set a reminder; keep watering as a human choice."],
      safety: "Keep open electronics away from water. Ask an adult to check wiring and use a protected sensor."
    },
    carrier: {
      model: "SUPPLY ROVER", title: "Carry a light supply tray", summary: "Move paper or other light supplies along a short, clear route at walking speed.",
      planTitle: "Classroom supply rover", description: "A slow tray rover follows a marked route and stops when its distance sensor sees an obstacle.",
      parts: ["Small low-voltage wheeled base", "Shallow tray for paper only", "Distance sensor and stop switch"],
      steps: ["Mark a short route on an empty floor.", "Test with a paper load and a stop button.", "Ask a partner to place a soft obstacle and check the stop."],
      safety: "Test with adult supervision away from people, stairs, pets, and heavy objects. Keep a reachable stop switch."
    },
    scout: {
      model: "GARDEN SCOUT", title: "Explore a school garden path", summary: "Use simple sensors to notice light and obstacles, then map a safe route on paper.",
      planTitle: "Garden-path scout", description: "A small rover gathers light and distance readings so students can compare different spots in a garden.",
      parts: ["Two-wheel rover kit", "Light sensor and distance sensor", "Notebook for a hand-drawn map"],
      steps: ["Make a short course from cardboard indoors.", "Write down sensor readings at each turn.", "Draw the route and mark where the rover needs help."],
      safety: "Keep the rover on a flat, enclosed course. Do not run it near steps, roads, or unsupervised outdoors."
    },
    helper: {
      model: "CLASSROOM BUDDY", title: "Make a classroom helper", summary: "Design a friendly desk robot that displays reminders and learning prompts without recording students.",
      planTitle: "Classroom Buddy", description: "A stationary robot model uses simple buttons and a display to show class reminders or a question of the day.",
      parts: ["Cardboard or low-voltage robot base", "Large push button and LED display", "Teacher-approved reminder cards"],
      steps: ["Choose one classroom reminder to display.", "Sketch a face, button, and readable screen.", "Ask classmates whether the message is clear and helpful."],
      safety: "Keep it stationary. Do not add cameras, microphones, student names, or personal information."
    },
    rescue: {
      model: "RESCUE ROVER", title: "Map a rescue supply route", summary: "Plan how a small rover could carry light supplies along a clear indoor route and stop at obstacles.",
      planTitle: "Rescue-route rover", description: "A supervised rover model follows a short marked route and carries only light classroom supplies.",
      parts: ["Low-voltage six-wheel rover kit", "Distance sensor and reachable stop switch", "Soft practice obstacle and paper route map"],
      steps: ["Draw a short, flat route with a clear finish point.", "Test the stop switch before adding a paper load.", "Place a soft obstacle on the route and record whether the rover stops."],
      safety: "Adult supervision is required. Test away from stairs, roads, people, pets, and heavy objects."
    },
    ocean: {
      model: "OCEAN EXPLORER", title: "Explore an ocean habitat", summary: "Create a tabletop submersible model and compare how light changes through layers of blue paper or clear material.",
      planTitle: "Ocean Explorer model", description: "A dry tabletop model shows how an underwater robot might carry a camera and report observations to a science team.",
      parts: ["Foam or cardboard submersible model", "Flashlight and blue transparent sheets", "Notebook for observations; keep electronics dry"],
      steps: ["Build a small model with a camera window and light.", "Shine a flashlight through different blue layers and compare what you can see.", "Sketch how the robot could send observations back to people."],
      safety: "Keep the project dry. Never put homemade electronics into water or handle real marine animals."
    },
    weather: {
      model: "WEATHER DRONE", title: "Model a weather scout", summary: "Plan how a small drone model could carry weather sensors and send readings to a science team.",
      planTitle: "Weather scout model", description: "A tabletop quadcopter model helps students map which measurements a weather team might collect and how to share them.",
      parts: ["Cardboard or paper quadcopter body", "Paper labels for temperature and wind sensors", "Weather chart from a trusted source"],
      steps: ["Draw where each sensor would go on the model.", "Choose one weather reading to record from a chart.", "Explain how people could use that reading and what else they should check."],
      safety: "Keep this as a paper or tabletop model. Do not build or fly homemade drones or spinning propellers."
    },
    satellite: {
      model: "ORBIT RELAY", title: "Design a satellite message relay", summary: "Trace how a small satellite could collect one measurement and send a message back to people on Earth.",
      planTitle: "Orbit relay model", description: "A paper satellite model shows how a sensor, power source, and communication link could work together.",
      parts: ["Cardboard cube body", "Paper or foil solar-panel shapes", "String or arrows to show the signal route"],
      steps: ["Sketch the sensor and panels on the satellite body.", "Choose a harmless classroom measurement to send on paper.", "Trace the message route back to a person who can check it."],
      safety: "Use craft materials only. Do not use lasers or point reflective materials at the Sun."
    },
    jarvis: {
      model: "JARVIS AI BOT", title: "Build a friendly tech guide", summary: "Plan a classroom robot that answers general technology questions without collecting personal information.",
      planTitle: "JARVIS classroom guide", description: "A friendly robot model displays short explanations from a teacher-approved technology guide.",
      parts: ["Cardboard robot shell or 3D model", "Large display or printed prompt cards", "Simple button to choose a topic"],
      steps: ["Choose three classroom topics and write short, checked answers.", "Sketch a clear screen and a button for each topic.", "Ask a classmate to try it and see whether the answers are easy to understand."],
      safety: "This website demo is not a live AI service. Keep student names and personal details out of any real assistant."
    }
  };
  let selected = "garden";
  let selectRobot = () => {};

  const renderList = (list, values) => list.replaceChildren(...values.map(text => {
    const item = document.createElement("li");
    item.textContent = text;
    return item;
  }));
  modelButtons.forEach(button => button.addEventListener("click", () => updateSelection(button.dataset.robot)));
  buildButton.addEventListener("click", () => {
    const project = projects[selected];
    document.querySelector("#robot-plan-title").textContent = project.planTitle;
    document.querySelector("#robot-plan-description").textContent = project.description;
    renderList(document.querySelector("#robot-plan-parts"), project.parts);
    renderList(document.querySelector("#robot-plan-steps"), project.steps);
    document.querySelector("#robot-plan-safety").textContent = `Safety first: ${project.safety}`;
    buildResult.hidden = false;
    builderStatus.textContent = `A safe first plan for “${project.title}” is ready.`;
    window.futureTechUnlock?.("robot");
    document.querySelector("#robot-plan-title").focus({ preventScroll: true });
  });

  const updateSelection = id => {
    if (!projects[id]) return;
    selected = id;
    const project = projects[id];
    modelButtons.forEach(button => {
      const active = button.dataset.robot === id;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    missionName.textContent = project.title;
    missionSummary.textContent = project.summary;
    stageLabel.textContent = `${String(modelButtons.findIndex(button => button.dataset.robot === id) + 1).padStart(2, "0")} · ${project.model}`;
    canvas.setAttribute("aria-label", `Interactive 3D model of the ${project.model.toLowerCase()}. Drag to rotate it and scroll to zoom.`);
    buildResult.hidden = true;
    builderStatus.textContent = "Choose a robot, then build its practical plan.";
    selectRobot(id);
  };

  try {
    const THREE = await import("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js");
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, .1, 40);
    camera.position.set(4.3, 3.15, 5.5);
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    scene.add(new THREE.HemisphereLight(0xc8e7ff, 0x10152f, 2.1));
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.8);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);
    const cyanLight = new THREE.PointLight(0x35dfff, 16, 8);
    cyanLight.position.set(-3, 2.7, 2);
    scene.add(cyanLight);

    const material = (color, metalness = .25, roughness = .36, emissive = 0x000000) => new THREE.MeshStandardMaterial({ color, metalness, roughness, emissive, emissiveIntensity: .55 });
    const materials = {
      blue: material(0x5778e8, .48, .28), blueLight: material(0x9ab6ff, .34, .32), dark: material(0x172449, .36, .34),
      cyan: material(0x72ecff, .28, .25, 0x1286a4), white: material(0xd9e8ff, .3, .32), rubber: material(0x202a42, .08, .82),
      green: material(0x70d49a, .18, .43), leaf: material(0x69df9b, .08, .38), soil: material(0x554332, .04, .88),
      orange: material(0xffc465, .26, .32), red: material(0xff718d, .14, .36), panel: material(0x3259b0, .62, .28)
    };
    const addMesh = (parent, geometry, mat, position, scale = [1, 1, 1], rotation = [0, 0, 0]) => {
      const mesh = new THREE.Mesh(geometry, mat);
      mesh.position.set(...position);
      mesh.scale.set(...scale);
      mesh.rotation.set(...rotation);
      parent.add(mesh);
      return mesh;
    };
    const addBox = (parent, size, position, mat, rotation) => addMesh(parent, new THREE.BoxGeometry(...size), mat, position, [1, 1, 1], rotation);
    const addSphere = (parent, radius, position, mat, scale = [1, 1, 1]) => addMesh(parent, new THREE.SphereGeometry(radius, 24, 18), mat, position, scale);
    const addCylinder = (parent, radiusTop, radiusBottom, height, position, mat, rotation = [0, 0, 0]) => addMesh(parent, new THREE.CylinderGeometry(radiusTop, radiusBottom, height, 24), mat, position, [1, 1, 1], rotation);

    const makeBase = (sixWheels = false) => {
      const root = new THREE.Group();
      addBox(root, [1.35, .38, .92], [0, .68, 0], materials.blue);
      addBox(root, [1.43, .11, .96], [0, .47, .01], materials.dark);
      addBox(root, [1.43, .1, .08], [0, .65, .5], materials.cyan);
      const wheelPositions = sixWheels ? [-.7, 0, .7].flatMap(x => [[x, .4, -.53], [x, .4, .53]]) : [-.73, .73].flatMap(x => [[x, .4, -.43], [x, .4, .43]]);
      wheelPositions.forEach(position => {
        addCylinder(root, .24, .24, .17, position, materials.rubber, [0, 0, Math.PI / 2]);
        addCylinder(root, .105, .105, .18, position, materials.cyan, [0, 0, Math.PI / 2]);
      });
      return root;
    };
    const makeGardenRover = () => {
      const root = makeBase();
      addCylinder(root, .27, .32, .36, [0, 1.03, 0], materials.green);
      addCylinder(root, .25, .25, .05, [0, 1.23, 0], materials.soil);
      addCylinder(root, .035, .035, .45, [-.42, 1.12, .03], materials.white);
      addSphere(root, .075, [-.42, 1.38, .03], materials.cyan, [1.25, .75, 1]);
      addSphere(root, .18, [-.13, 1.52, 0], materials.leaf, [.72, 1.45, .45]).rotation.z = -.38;
      addSphere(root, .17, [.12, 1.55, .02], materials.leaf, [.68, 1.45, .42]).rotation.z = .4;
      addSphere(root, .13, [.03, 1.71, -.02], materials.green, [.62, 1.2, .42]).rotation.z = -.1;
      addBox(root, [.36, .13, .08], [0, .88, .51], materials.white);
      addSphere(root, .045, [0, .88, .56], materials.cyan);
      return root;
    };
    const makeCarrierRover = () => {
      const root = makeBase();
      addBox(root, [.98, .11, .75], [0, .96, -.02], materials.orange);
      addBox(root, [.72, .53, .59], [0, 1.27, -.04], materials.white);
      addBox(root, [.12, .36, .035], [0, 1.27, .263], materials.red);
      addBox(root, [.34, .12, .035], [0, 1.27, .263], materials.red);
      addCylinder(root, .035, .035, .28, [-.36, 1.08, -.27], materials.dark);
      addSphere(root, .11, [-.36, 1.27, -.27], materials.cyan, [1.3, .9, .85]);
      addBox(root, [.94, .08, .06], [0, .52, .55], materials.cyan);
      return root;
    };
    const makeScoutRover = () => {
      const root = makeBase(true);
      addBox(root, [.58, .16, .72], [0, .99, 0], materials.white);
      addCylinder(root, .06, .08, .52, [0, 1.28, 0], materials.blueLight);
      addSphere(root, .2, [0, 1.61, 0], materials.dark);
      addSphere(root, .09, [0, 1.61, .16], materials.cyan, [1.15, .8, .48]);
      addCylinder(root, .018, .018, .42, [.21, 1.7, -.08], materials.orange);
      addSphere(root, .055, [.21, 1.93, -.08], materials.orange);
      [-1, 1].forEach(side => {
        addBox(root, [.52, .05, .78], [side * 1.02, 1.1, 0], materials.panel, [0, 0, side * -.06]);
        for (let row = -1; row <= 1; row++) addBox(root, [.43, .012, .018], [side * 1.02, 1.13, row * .2], materials.cyan);
        addBox(root, [.11, .34, .11], [side * .72, .94, 0], materials.blueLight);
      });
      const antennaRing = addMesh(root, new THREE.TorusGeometry(.16, .018, 8, 32), materials.cyan, [0, 1.94, 0], [1, 1, 1], [Math.PI / 2.8, 0, 0]);
      antennaRing.rotation.y = .3;
      return root;
    };
    const makeClassroomBuddy = () => {
      const root = new THREE.Group();
      addBox(root, [.78, .62, .43], [0, 1.02, 0], materials.white);
      addBox(root, [.48, .31, .04], [0, 1.06, .24], materials.dark);
      addBox(root, [.22, .055, .025], [0, .96, .27], materials.cyan);
      addCylinder(root, .11, .11, .14, [0, 1.4, 0], materials.blueLight);
      addSphere(root, .35, [0, 1.76, 0], materials.blueLight, [1.12, .9, .86]);
      addBox(root, [.49, .23, .045], [0, 1.77, .29], materials.dark);
      addSphere(root, .045, [-.13, 1.8, .326], materials.cyan);
      addSphere(root, .045, [.13, 1.8, .326], materials.cyan);
      addBox(root, [.14, .018, .015], [0, 1.69, .33], materials.red);
      [-1, 1].forEach(side => {
        addSphere(root, .14, [side * .47, 1.24, 0], materials.blue);
        addCylinder(root, .085, .085, .42, [side * .66, 1.08, 0], materials.blueLight, [0, 0, Math.PI / 2]);
        addSphere(root, .105, [side * .88, 1.08, 0], materials.cyan);
        addCylinder(root, .085, .085, .32, [side * .22, .49, 0], materials.dark);
        addBox(root, [.3, .12, .39], [side * .22, .22, .04], materials.blue);
      });
      addSphere(root, .045, [0, 1.52, 0], materials.orange);
      return root;
    };
    const makeRescueRover = () => {
      const root = makeBase(true);
      addBox(root, [1.04, .13, .76], [0, .97, 0], materials.orange);
      addBox(root, [.62, .42, .62], [0, 1.25, -.04], materials.white);
      addBox(root, [.095, .24, .035], [0, 1.27, .28], materials.red);
      addBox(root, [.25, .075, .035], [0, 1.27, .28], materials.red);
      addCylinder(root, .045, .06, .43, [.35, 1.48, -.16], materials.blueLight);
      addSphere(root, .12, [.35, 1.74, -.16], materials.red);
      addBox(root, [1.12, .12, .13], [0, .63, .62], materials.cyan);
      addSphere(root, .075, [-.3, 1.08, .34], materials.cyan);
      addSphere(root, .075, [.3, 1.08, .34], materials.cyan);
      return root;
    };
    const makeOceanExplorer = () => {
      const root = new THREE.Group();
      addSphere(root, .58, [0, 1.04, 0], materials.blue, [1.18, .83, .8]);
      addSphere(root, .3, [0, 1.39, .02], materials.blueLight, [1.04, .8, .8]);
      addSphere(root, .23, [0, 1.19, .42], materials.dark, [1.3, .75, .32]);
      addSphere(root, .055, [-.1, 1.22, .53], materials.cyan);
      addSphere(root, .055, [.1, 1.22, .53], materials.cyan);
      addSphere(root, .14, [0, .68, .06], materials.orange, [.85, .7, .85]);
      [-1, 1].forEach(side => [0, 1].forEach(row => {
        const x = side * .63;
        const y = .83 + row * .43;
        addCylinder(root, .19, .19, .17, [x, y, 0], materials.dark, [0, 0, Math.PI / 2]);
        addMesh(root, new THREE.TorusGeometry(.15, .025, 8, 28), materials.cyan, [x, y, .11]);
        addSphere(root, .035, [x, y, .15], materials.white);
      }));
      addCylinder(root, .025, .025, .28, [0, 1.83, -.04], materials.white);
      addSphere(root, .07, [0, 1.98, -.04], materials.red);
      return root;
    };
    const makeWeatherDrone = () => {
      const root = new THREE.Group();
      addBox(root, [.56, .2, .48], [0, 1.22, 0], materials.white);
      addBox(root, [.36, .25, .035], [0, 1.22, .25], materials.dark);
      addSphere(root, .07, [0, 1.22, .29], materials.cyan);
      addBox(root, [1.38, .08, .13], [0, 1.26, 0], materials.blueLight);
      addBox(root, [.13, .08, 1.34], [0, 1.26, 0], materials.blueLight);
      [-1, 1].forEach(side => [-1, 1].forEach(forward => {
        const x = side * .62;
        const z = forward * .59;
        addCylinder(root, .15, .15, .09, [x, 1.34, z], materials.cyan);
        addMesh(root, new THREE.TorusGeometry(.2, .016, 8, 28), materials.blueLight, [x, 1.39, z], [1, 1, 1], [Math.PI / 2, 0, 0]);
        addBox(root, [.34, .025, .055], [x, 1.4, z], materials.orange);
      }));
      addBox(root, [.12, .42, .12], [-.22, .88, 0], materials.dark);
      addBox(root, [.12, .42, .12], [.22, .88, 0], materials.dark);
      return root;
    };
    const makeOrbitRelay = () => {
      const root = new THREE.Group();
      addBox(root, [.68, .66, .58], [0, 1.15, 0], materials.white);
      addBox(root, [.34, .34, .035], [0, 1.18, .31], materials.dark);
      addSphere(root, .09, [0, 1.18, .35], materials.cyan);
      addCylinder(root, .035, .035, .35, [0, 1.67, -.04], materials.orange);
      addSphere(root, .12, [0, 1.86, -.04], materials.blueLight, [1.1, .55, 1.1]);
      [-1, 1].forEach(side => {
        addBox(root, [.76, .07, .62], [side * .94, 1.15, 0], materials.panel);
        for (let row = -1; row <= 1; row++) addBox(root, [.68, .014, .018], [side * .94, 1.195, row * .17], materials.cyan);
        addBox(root, [.12, .16, .14], [side * .48, 1.15, 0], materials.orange);
      });
      addBox(root, [.12, .38, .12], [0, .66, 0], materials.blue);
      addBox(root, [.62, .08, .58], [0, .43, 0], materials.dark);
      return root;
    };
    const makeJarvisBot = () => {
      const root = new THREE.Group();
      addBox(root, [.8, .72, .55], [0, 1.02, 0], materials.blue);
      addBox(root, [.53, .39, .045], [0, 1.06, .3], materials.dark);
      addMesh(root, new THREE.TorusGeometry(.17, .035, 10, 36), materials.cyan, [0, 1.08, .34]);
      addSphere(root, .07, [0, 1.08, .36], materials.white, [1, 1, .35]);
      addCylinder(root, .06, .06, .2, [0, 1.43, 0], materials.blueLight);
      addSphere(root, .45, [0, 1.93, 0], materials.blueLight, [1.08, .93, .9]);
      addBox(root, [.69, .43, .05], [0, 1.94, .37], materials.dark);
      addSphere(root, .09, [-.17, 1.98, .41], materials.cyan, [1, 1.1, .5]);
      addSphere(root, .09, [.17, 1.98, .41], materials.cyan, [1, 1.1, .5]);
      addBox(root, [.17, .025, .025], [0, 1.82, .42], materials.red);
      addCylinder(root, .035, .035, .27, [0, 2.38, 0], materials.cyan);
      addSphere(root, .08, [0, 2.53, 0], materials.orange);
      [-1, 1].forEach(side => {
        addSphere(root, .16, [side * .47, 1.32, 0], materials.blueLight);
        addCylinder(root, .09, .09, .5, [side * .66, 1.02, 0], materials.blueLight, [0, 0, Math.PI / 2]);
        addSphere(root, .12, [side * .91, 1.02, 0], materials.cyan);
        addBox(root, [.24, .51, .25], [side * .24, .43, 0], materials.dark);
        addBox(root, [.34, .13, .4], [side * .24, .16, .035], materials.blue);
      });
      return root;
    };

    const platform = addCylinder(scene, 1.48, 1.62, .16, [0, .04, 0], material(0x17264d, .46, .4));
    platform.receiveShadow = false;
    const platformRing = addMesh(scene, new THREE.TorusGeometry(1.43, .018, 8, 80), materials.cyan, [0, .14, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
    const robots = { garden: makeGardenRover(), carrier: makeCarrierRover(), scout: makeScoutRover(), helper: makeClassroomBuddy(), rescue: makeRescueRover(), ocean: makeOceanExplorer(), weather: makeWeatherDrone(), satellite: makeOrbitRelay(), jarvis: makeJarvisBot() };
    Object.entries(robots).forEach(([id, robot]) => { robot.visible = id === selected; scene.add(robot); });
    let activeRobot = robots[selected];
    let dragging = false;
    let previousX = 0;
    let previousY = 0;
    let visible = true;
    let frame = null;
    let pauseTimer = null;
    const target = new THREE.Vector3(0, .83, 0);
    camera.lookAt(target);

    const renderOnce = () => renderer.render(scene, camera);
    const animate = () => {
      if (!visible) { frame = null; return; }
      if (document.hidden || document.body.classList.contains('hand-tracking-active')) {
        frame = null;
        if (!pauseTimer) {
          pauseTimer = window.setTimeout(() => { pauseTimer = null; startAnimation(); }, 250);
        }
        return;
      }
      if (!reducedMotion && !dragging) {
        activeRobot.rotation.y += .0035;
        platformRing.rotation.z += .001;
      }
      renderer.render(scene, camera);
      frame = window.requestAnimationFrame(animate);
    };
    const startAnimation = () => { if (frame === null && pauseTimer === null && visible && !reducedMotion) animate(); };
    const resize = () => {
      const bounds = stage.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      renderer.setSize(bounds.width, bounds.height, false);
      camera.aspect = bounds.width / bounds.height;
      camera.updateProjectionMatrix();
      renderOnce();
    };
    if ("ResizeObserver" in window) new ResizeObserver(resize).observe(stage);
    else window.addEventListener("resize", resize);
    if ("IntersectionObserver" in window && !reducedMotion) {
      new IntersectionObserver(entries => {
        visible = entries[0].isIntersecting;
        if (visible) startAnimation();
        else { if (frame !== null) { window.cancelAnimationFrame(frame); frame = null; } if (pauseTimer !== null) { window.clearTimeout(pauseTimer); pauseTimer = null; } }
      }, { threshold: .05 }).observe(stage);
    }
    canvas.addEventListener("pointerdown", event => {
      dragging = true;
      previousX = event.clientX;
      previousY = event.clientY;
      canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener("pointermove", event => {
      if (!dragging) return;
      activeRobot.rotation.y += (event.clientX - previousX) * .012;
      activeRobot.rotation.x = Math.max(-.24, Math.min(.24, activeRobot.rotation.x + (event.clientY - previousY) * .006));
      previousX = event.clientX;
      previousY = event.clientY;
      if (reducedMotion) renderOnce();
    });
    const stopDrag = () => { dragging = false; };
    canvas.addEventListener("pointerup", stopDrag);
    canvas.addEventListener("pointercancel", stopDrag);
    canvas.addEventListener("wheel", event => {
      event.preventDefault();
      const distance = Math.max(4.3, Math.min(7.8, camera.position.distanceTo(target) + event.deltaY * .0025));
      camera.position.copy(camera.position.clone().sub(target).normalize().multiplyScalar(distance).add(target));
      camera.lookAt(target);
      renderOnce();
    }, { passive: false });
    canvas.addEventListener("keydown", event => {
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        activeRobot.rotation.y += event.key === "ArrowLeft" ? -.16 : .16;
        event.preventDefault();
        renderOnce();
      }
    });
    selectRobot = id => {
      selected = id;
      Object.entries(robots).forEach(([key, robot]) => { robot.visible = key === id; });
      activeRobot = robots[id];
      activeRobot.rotation.x = 0;
      renderOnce();
      viewerStatus.textContent = `${projects[id].model} ready · drag to rotate`;
    };
    resize();
    fallback.hidden = true;
    viewerStatus.textContent = "Plant Rover ready · drag to rotate";
    startAnimation();
  } catch {
    canvas.hidden = true;
    fallback.hidden = false;
    viewerStatus.textContent = "3D preview unavailable";
  }
}


function setupVoiceControl() {
  const fab = document.querySelector("#voice-control-fab");
  const fabLabel = document.querySelector("#voice-fab-label");
  const panel = document.querySelector("#voice-control-panel");
  const closeBtn = document.querySelector("#voice-panel-close");
  const listenBtn = document.querySelector("#voice-listen-btn");
  const transcriptEl = document.querySelector("#voice-transcript");
  const replyBox = document.querySelector("#voice-reply-box");
  const statusEl = document.querySelector("#voice-status");
  const speakCheckbox = document.querySelector("#voice-speak-feedback");
  const langSelect = document.querySelector("#voice-lang-select");
  const typeForm = document.querySelector("#voice-type-form");
  const typeInput = document.querySelector("#voice-type-input");
  const captionBox = document.querySelector("#voice-live-caption");
  const captionText = document.querySelector("#voice-caption-text");
  if (!fab || !panel || !listenBtn) return;

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let wantListening = false;
  let isPaused = false;
  let recognition = null;
  let ignoreUntil = 0;
  let restartTimer = null;
  let captionTimer = null;
  let autoScrollRaf = 0;
  let autoScrollSpeed = 0;
  let commandCount = 0;

  const showCaption = (text, sticky = false) => {
    if (!captionBox || !captionText) return;
    captionText.textContent = text;
    captionBox.hidden = false;
    window.clearTimeout(captionTimer);
    if (!sticky) {
      captionTimer = window.setTimeout(() => {
        if (!wantListening) captionBox.hidden = true;
        else captionText.textContent = isPaused ? "Voice paused — say 'wake up' to resume" : "Listening… speak naturally";
      }, 3600);
    }
  };

  const setReply = (text, speak = true) => {
    if (replyBox) {
      replyBox.textContent = text;
      replyBox.hidden = false;
    }
    showCaption(text);
    if (!speak || !speakCheckbox?.checked || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = langSelect?.value || "en-IN";
    utterance.rate = 1.03;
    utterance.pitch = 1.04;
    utterance.onstart = () => { ignoreUntil = performance.now() + Math.min(8000, Math.max(1800, text.length * 65)); };
    utterance.onend = () => { ignoreUntil = performance.now() + 350; };
    try { window.speechSynthesis.speak(utterance); } catch { /* ignore */ }
  };

  const stopAutoScroll = () => {
    autoScrollSpeed = 0;
    if (autoScrollRaf) cancelAnimationFrame(autoScrollRaf);
    autoScrollRaf = 0;
  };

  const startAutoScroll = speed => {
    stopAutoScroll();
    autoScrollSpeed = speed;
    const step = () => {
      if (!autoScrollSpeed) return;
      window.scrollBy({ top: autoScrollSpeed, behavior: "instant" });
      autoScrollRaf = requestAnimationFrame(step);
    };
    autoScrollRaf = requestAnimationFrame(step);
  };

  const setPanelOpen = open => {
    panel.hidden = !open;
    fab.setAttribute("aria-expanded", String(open));
  };

  fab.addEventListener("click", () => setPanelOpen(panel.hidden));
  closeBtn?.addEventListener("click", () => setPanelOpen(false));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !panel.hidden) setPanelOpen(false);
  });

  // Clean casual filler phrases & normalize layman/Hinglish speech
  const cleanUtterance = raw => {
    let s = raw.toLowerCase().trim()
      .replace(/[.,!?;:"'’]+/g, " ")
      .replace(/\s+/g, " ");
    const fillers = [
      /^(hey|hi|hello|ok|okay|yo|bro|bhai|buddy|please|plz|pls|friday|jarvis|gemini|computer|assistant)\s+/g,
      /^(can you|could you|would you|will you|i want to|i wanna|i would like to|let me|lets|let us|just|now|please|mujhe|zara|ek baar)\s+/g,
      /\s+(please|bro|bhai|buddy|now|for me|karo|kardo|kar do|dikhao|dikha do|chalo|jao)$/g
    ];
    for (let pass = 0; pass < 3; pass++) {
      fillers.forEach(re => { s = s.replace(re, "").trim(); });
    }
    return s;
  };

  const goToSection = (id, label) => {
    const el = document.getElementById(id);
    if (!el) return false;
    stopAutoScroll();
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    setReply(`Taking you to ${label}.`);
    return true;
  };

  // Universal Fuzzy Clicker: finds ANY visible button, link, or summary matching spoken words
  const clickBySpokenName = targetPhrase => {
    const words = targetPhrase.toLowerCase().split(/\s+/).filter(w => w.length > 1 && !["the", "button", "link", "option", "tab", "on", "to", "a", "an", "that", "this"].includes(w));
    if (!words.length) return false;

    const candidates = [...document.querySelectorAll("button, a, summary, [role='button']")].filter(el => {
      if (el.disabled || el.closest("[hidden]")) return false;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    });

    let bestEl = null;
    let bestScore = 0;

    for (const el of candidates) {
      const text = `${el.getAttribute("aria-label") || ""} ${el.textContent || ""}`.toLowerCase().replace(/\s+/g, " ").trim();
      if (!text) continue;
      let score = 0;
      if (text === targetPhrase) score += 100;
      else if (text.includes(targetPhrase)) score += 60;
      for (const w of words) {
        if (text.includes(w)) score += 15 + Math.min(w.length, 8);
      }
      // Bonus if currently visible inside viewport
      const r = el.getBoundingClientRect();
      if (r.top >= 0 && r.bottom <= window.innerHeight) score += 8;
      if (score > bestScore) {
        bestScore = score;
        bestEl = el;
      }
    }

    if (bestEl && bestScore >= 18) {
      bestEl.scrollIntoView({ behavior: "smooth", block: "center" });
      window.setTimeout(() => bestEl.click(), 180);
      const label = (bestEl.textContent || bestEl.getAttribute("aria-label") || "button").trim().slice(0, 42);
      setReply(`Clicked "${label}".`);
      return true;
    }
    return false;
  };

  // Read aloud the section currently on screen
  const readCurrentSection = () => {
    const sections = [...document.querySelectorAll("main > section")];
    const current = sections.find(sec => {
      const r = sec.getBoundingClientRect();
      return r.top < innerHeight * 0.55 && r.bottom > innerHeight * 0.25;
    }) || sections[0];
    if (!current) return;
    const h = current.querySelector("h1, h2, h3")?.textContent?.trim() || "";
    const p = current.querySelector(".section-intro, .hero-lede, .er-sub, p:not(.eyebrow)")?.textContent?.trim() || "";
    const summary = `${h}. ${p}`.trim();
    if (summary) setReply(summary);
  };

  // Search site content & built-in layman knowledge for ANY open-ended question
  const answerAnyQuestion = raw => {
    const q = raw.toLowerCase();

    // Creator / Presentation Team
    if (/who made|who built|who created|team|partners|poorab|kartik|ashrav|hitansh/.test(q)) {
      return "This Future Tech website was created for Computer Week by Kartik, Ashrav, Poorab, Hitansh, and their AI partner Friday!";
    }
    if (/what can you do|help me|what can i say|how does voice work|commands/.test(q)) {
      return "You can talk to me in normal everyday words! Say things like: go down, make it dark, turn on warp drive, show me 3D robots, play coding game, draw in pink, put qubit in superposition, click any button, or ask me any tech question!";
    }
    if (/^(hi|hello|hey|namaste|good morning|good afternoon|good evening|how are you|whats up|what is up)/.test(q)) {
      return "Hello! I am your unlimited Future Tech voice assistant. Tell me where to go, what lab to try, or ask me any question about technology!";
    }
    if (/thank you|thanks|awesome|cool|nice|amazing|good job/.test(q)) {
      window.futureTechReact?.("🚀");
      return "You're welcome! Let me know what you want to explore next.";
    }
    if (/time|what time/.test(q) && !q.includes("portal") && !q.includes("timeline")) {
      return `Right now it is ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}.`;
    }
    if (/date|what day|today/.test(q) && !q.includes("timeline")) {
      return `Today is ${new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}.`;
    }
    if (/qubit|superposition|quantum/.test(q)) {
      return "A normal computer bit can only be 0 or 1. A quantum qubit can be in superposition, which is a blend of both 0 and 1 at the same time until you measure it! Want to try the Qubit Simulator?";
    }
    if (/artificial intelligence|\bai\b|machine learning/.test(q)) {
      return "Artificial Intelligence is software that learns patterns from lots of examples to help answer questions, recognize pictures, or solve problems—though humans should always double-check important answers.";
    }
    if (/eye control|eye tracking|gaze/.test(q)) {
      return "Eye Control uses your webcam locally to track where your pupils look. You can hover on any button for about one second or double-blink to click without touching anything!";
    }
    if (/neural|brain|bci/.test(q)) {
      return "Neural feedback interfaces sense your attention and focus rhythms in real time so a website can calm down when you read deeply or suggest your next shortcut automatically.";
    }
    if (/moon|selene|earthrise|distance/.test(q)) {
      return "The Moon is about 384,400 kilometers away from Earth. In our SELENE Earthrise concept, astronauts travel there in four days and watch the blue Earth rise above the lunar craters.";
    }
    if (/robot|drone|rover/.test(q)) {
      return "Robots follow a simple loop: sensors observe the world, a program decides what to do, and motors take action. You can spin 9 real 3D robots in Robot Studio!";
    }
    if (/password|cyber|hack|safe/.test(q)) {
      return "The easiest way to stay safe online is using a long passphrase made of 4 random words with numbers and symbols—easy for humans to remember, and takes centuries for computers to crack!";
    }

    // Dynamic Site Search: find matching heading/paragraph anywhere on the website
    const keywords = q.replace(/[^a-z0-9\s]/g, "").split(/\s+/).filter(w => w.length > 3 && !["what", "when", "where", "which", "about", "does", "this", "that", "with", "from", "have", "tell", "explain", "show", "website", "page"].includes(w));
    if (keywords.length) {
      let bestText = "";
      let bestHits = 0;
      document.querySelectorAll("main article, main section").forEach(block => {
        const heading = block.querySelector("h2, h3, h4")?.textContent?.trim() || "";
        const para = block.querySelector("p:not(.eyebrow)")?.textContent?.trim() || "";
        const combined = `${heading} ${para}`.toLowerCase();
        let hits = 0;
        keywords.forEach(k => { if (combined.includes(k)) hits++; });
        if (hits > bestHits && para.length > 25) {
          bestHits = hits;
          bestText = heading ? `${heading}: ${para}` : para;
        }
      });
      if (bestHits > 0 && bestText) {
        return bestText.slice(0, 240);
      }
    }

    // Also route into JARVIS if it looks like a question
    const jarvisInput = document.querySelector("#jarvis-input");
    const jarvisForm = document.querySelector("#jarvis-form");
    if (jarvisInput && jarvisForm && /\b(what|why|how|who|when|where|explain|define|tell)\b/.test(q)) {
      jarvisInput.value = raw.trim();
      jarvisForm.requestSubmit();
      return "I asked JARVIS for you—check the JARVIS chat or ask me to open any lab!";
    }

    return `I heard "${raw.trim()}". Try saying things like "go down", "make it dark", "open qubit lab", "turn on warp", or "click [button name]".`;
  };

  // Execute one single natural-language intent
  const runSingleIntent = rawPart => {
    const cmd = cleanUtterance(rawPart);
    if (!cmd) return false;

    // 0. Sleep / Wake / Stop listening
    if (/^(stop listening|turn off mic|turn off voice|mute mic|mic off|band karo|shut down voice|goodbye voice)$/.test(cmd)) {
      stopListening();
      setReply("Unlimited voice control turned off. Tap the mic anytime to start again.");
      return true;
    }
    if (/^(pause voice|go to sleep|wait a second|hold on)$/.test(cmd)) {
      isPaused = true;
      fabLabel.textContent = "Paused…";
      setReply("Voice paused. Say 'wake up' whenever you need me.");
      return true;
    }
    if (isPaused) {
      if (/\b(wake up|resume|start again|listen|hello|hey)\b/.test(cmd)) {
        isPaused = false;
        fabLabel.textContent = "Listening ∞";
        setReply("I'm awake and listening!");
        return true;
      }
      return false;
    }
    if (/^(stop talking|be quiet|shush|shut up|quiet|chup)$/.test(cmd)) {
      window.speechSynthesis?.cancel();
      showCaption("Speech stopped.");
      return true;
    }

    // 1. Direct JARVIS / Tips Bot / Certificate Name / Cyber Password / Idea Problem
    if (/^(ask jarvis|tell jarvis|jarvis)\s+(.+)/.test(cmd)) {
      const q = cmd.replace(/^(ask jarvis|tell jarvis|jarvis)\s+/, "").trim();
      const jarvisInput = document.querySelector("#jarvis-input");
      const jarvisForm = document.querySelector("#jarvis-form");
      if (q && jarvisInput && jarvisForm) {
        goToSection("jarvis", "JARVIS");
        jarvisInput.value = q;
        jarvisForm.requestSubmit();
        return true;
      }
    }
    if (/^(my name is|put my name as|certificate name)\s+(.+)/.test(cmd)) {
      const name = rawPart.trim().replace(/^.*?(my name is|put my name as|certificate name)\s+/i, "").trim();
      const input = document.querySelector("#certificate-name");
      if (input && name) {
        input.value = name;
        input.dispatchEvent(new Event("input", { bubbles: true }));
        setReply(`Updated your certificate name to ${name}.`);
        return true;
      }
    }
    if (/^(test password|check password|try password)\s+(.+)/.test(cmd)) {
      const pw = rawPart.trim().replace(/^.*?(test password|check password|try password)\s+/i, "").trim();
      const input = document.querySelector("#cyber-password-input");
      if (input && pw) {
        goToSection("cyber-lab", "Password Cyber Lab");
        input.value = pw;
        input.dispatchEvent(new Event("input", { bubbles: true }));
        setReply(`Testing password strength for ${pw}.`);
        return true;
      }
    }
    if (/^(my problem is|problem is)\s+(.+)/.test(cmd)) {
      const prob = rawPart.trim().replace(/^.*?(my problem is|problem is)\s+/i, "").trim();
      const input = document.querySelector("#idea-problem");
      if (input && prob) {
        goToSection("idea-lab", "Idea Lab");
        input.value = prob;
        input.dispatchEvent(new Event("input", { bubbles: true }));
        document.querySelector("#idea-builder")?.requestSubmit();
        setReply(`Built an invention prototype for: ${prob}.`);
        return true;
      }
    }

    // 2. Reading aloud
    if (/\b(read this|read page|read section|read aloud|speak this|what does this say)\b/.test(cmd)) {
      readCurrentSection();
      return true;
    }

    // 3. Natural Scrolling + Auto-Scroll + Hinglish
    if (/\b(stop scrolling|freeze scroll|stop moving|ruk jao|ruko)\b/.test(cmd)) {
      stopAutoScroll();
      setReply("Stopped scrolling.");
      return true;
    }
    if (/\b(slowly scroll down|auto scroll|keep scrolling|scroll slowly)\b/.test(cmd)) {
      startAutoScroll(2.2);
      setReply("Auto-scrolling slowly. Say 'stop scrolling' anytime.");
      return true;
    }
    if (/\b(slowly scroll up|auto scroll up)\b/.test(cmd)) {
      startAutoScroll(-2.2);
      setReply("Auto-scrolling upward.");
      return true;
    }
    if (/\b(scroll down|go down|move down|page down|next part|keep going|down a bit|little down|neeche|niche)\b/.test(cmd) || cmd === "down") {
      stopAutoScroll();
      window.scrollBy({ top: window.innerHeight * 0.72, behavior: "smooth" });
      showCaption("Scrolling down ↓");
      return true;
    }
    if (/\b(scroll up|go up|move up|page up|back up|up a bit|little up|upar|oopar)\b/.test(cmd) || cmd === "up") {
      stopAutoScroll();
      window.scrollBy({ top: -window.innerHeight * 0.72, behavior: "smooth" });
      showCaption("Scrolling up ↑");
      return true;
    }
    if (/\b(go to top|back to top|very top|beginning|start of page|sabse upar)\b/.test(cmd) || cmd === "top") {
      return goToSection("earthrise", "the very top");
    }
    if (/\b(go to bottom|very bottom|end of page|thank you slide|credits|sabse neeche)\b/.test(cmd) || cmd === "bottom") {
      return goToSection("thank-you", "the Thank You slide");
    }

    // 4. Theme, Lighting & Futuristic Quantum FX (layman terms!)
    if (/\b(dark mode|dark theme|make it dark|too bright|night mode|black mode|andhera|lights off)\b/.test(cmd)) {
      if (document.documentElement.dataset.theme !== "dark") document.querySelector("#theme-toggle")?.click();
      setReply("Switched to deep-space dark mode.");
      return true;
    }
    if (/\b(light mode|light theme|make it light|make it bright|white mode|day mode|ujala|lights on)\b/.test(cmd)) {
      if (document.documentElement.dataset.theme === "dark") document.querySelector("#theme-toggle")?.click();
      setReply("Switched to bright light mode.");
      return true;
    }
    if (/\b(warp|fast stars|hyper speed|hyperspeed|space speed|fly fast|light speed|lightspeed)\b/.test(cmd)) {
      document.querySelector("#q-warp")?.click();
      setReply("Toggled Warp Drive!");
      return true;
    }
    if (/\b(zero g|zero gravity|no gravity|float cards|floating mode|levitate)\b/.test(cmd)) {
      document.querySelector("#q-zerog")?.click();
      setReply("Toggled Zero Gravity levitation!");
      return true;
    }
    if (/\b(overdrive|more glow|super glow|max power|neon boost|plasma mode)\b/.test(cmd)) {
      document.querySelector("#q-overdrive")?.click();
      setReply("Toggled Quantum Overdrive!");
      return true;
    }
    if (/\b(toggle 3d scroll|3d scroll off|3d scroll on|turn off 3d scroll|turn on 3d scroll)\b/.test(cmd)) {
      document.querySelector("#q-3dscroll")?.click();
      setReply("Toggled 3D perspective scroll animations!");
      return true;
    }
    if (/\b(firewall|play firewall|cyber defense|malware game)\b/.test(cmd)) {
      goToSection("mini-arcade", "Cyber Firewall Defense");
      document.querySelector("#tab-firewall")?.click();
      return true;
    }
    if (/\b(memory game|quantum memory|matching game|memory match)\b/.test(cmd)) {
      goToSection("mini-arcade", "Quantum Memory Match");
      document.querySelector("#tab-memory")?.click();
      return true;
    }
    if (/\b(binary blitz|binary game|play binary|bits game)\b/.test(cmd)) {
      goToSection("mini-arcade", "Binary Speed Blitz");
      document.querySelector("#tab-binary")?.click();
      return true;
    }
    if (/\b(lunar lander|moon lander|lander game|play lander)\b/.test(cmd)) {
      goToSection("mini-arcade", "Lunar Precision Lander");
      document.querySelector("#tab-lander")?.click();
      return true;
    }
    if (/\b(snake|cyber snake|neon snake|play snake)\b/.test(cmd)) {
      goToSection("mini-arcade", "Cyber Neon Snake");
      document.querySelector("#tab-snake")?.click();
      return true;
    }
    if (/\b(flip card|flip the card|turn card|show back)\b/.test(cmd)) {
      const activeCard = document.querySelector(".stack-card-3d.is-active") || document.querySelector(".stack-card-3d");
      if (activeCard) {
        activeCard.click();
        setReply("Flipped the 3D hologram card!");
        return true;
      }
    }
    if (/\b(scanline|scan lines|holo grid|visor lines|hologram lines)\b/.test(cmd)) {
      document.querySelector("#q-holo")?.click();
      setReply("Toggled holographic scanlines.");
      return true;
    }
    if (/\b(confetti|celebrate|party|throw paper|fireworks|boom)\b/.test(cmd)) {
      window.futureTechConfetti?.();
      setReply("Celebrating with confetti!");
      return true;
    }
    if (/\b(full screen|fullscreen|big screen|maximize)\b/.test(cmd)) {
      document.querySelector("#remote-fullscreen")?.click();
      setReply("Toggling fullscreen mode.");
      return true;
    }
    if (/\b(mute sound|sound off|no sound|silent)\b/.test(cmd)) {
      window.futureTechSetSfx?.(false);
      showCaption("Sound effects muted.");
      return true;
    }
    if (/\b(sound on|unmute sound|enable sound)\b/.test(cmd)) {
      window.futureTechSetSfx?.(true);
      setReply("Sound effects enabled.");
      return true;
    }

    // 5. Widgets, Panels & Modals
    if (/\b(command box|command palette|terminal|shortcut bar|control k)\b/.test(cmd)) {
      document.querySelector("#cmd-palette-toggle")?.click();
      setReply("Opened Quantum Command Palette.");
      return true;
    }
    if (/\b(demo eye|demo gaze|fake eye|mouse eye)\b/.test(cmd)) {
      document.querySelector("#eye-sim-btn")?.click();
      setReply("Toggled Demo Gaze Mode.");
      return true;
    }
    if (/\b(close eye|stop eye|turn off eye)\b/.test(cmd)) {
      document.querySelector("#eye-stop-btn")?.click();
      document.querySelector("#eye-panel-close")?.click();
      setReply("Eye control turned off.");
      return true;
    }
    if (/\b(eye control|open eye|track my eyes|use my eyes|eye mode)\b/.test(cmd)) {
      const eyePanel = document.querySelector("#eye-control-panel");
      if (eyePanel?.hidden) document.querySelector("#eye-control-fab")?.click();
      setReply("Opened Eye Control. You can start the camera or try Demo Gaze Mode.");
      return true;
    }
    if (/\b(close hand|stop hand|turn off hand)\b/.test(cmd)) {
      document.querySelector("#hand-control-close")?.click();
      setReply("Closed hand controls.");
      return true;
    }
    if (/\b(hand control|open hand|use my hands|hand gesture|gesture mode)\b/.test(cmd)) {
      const handPanel = document.querySelector("#hand-control-panel");
      if (handPanel?.hidden) document.querySelector("#hand-control-toggle")?.click();
      setReply("Opened Hand Controls.");
      return true;
    }
    if (/\b(close tips|close spark)\b/.test(cmd)) {
      document.querySelector("#tips-bot-close")?.click();
      setReply("Closed Spark Tips Bot.");
      return true;
    }
    if (/\b(audio orb|sound orb|voice orb|visualizer|stage orb)\b/.test(cmd)) {
      const orbPanel = document.querySelector("#audio-orb-panel");
      if (orbPanel?.hidden) document.querySelector("#audio-orb-fab")?.click();
      setReply("Opened the Mic-Reactive Neural Audio Orb!");
      return true;
    }
    if (/\b(open tips|tips bot|tips and tricks|open spark|give me a tip|some tips)\b/.test(cmd)) {
      const tipsPanel = document.querySelector("#tips-bot-panel");
      if (tipsPanel?.hidden) document.querySelector("#tips-bot-fab")?.click();
      setReply("Opened Spark, your Tips and Tricks bot.");
      return true;
    }
    if (/\b(presenter remote|open remote|shortcuts)\b/.test(cmd)) {
      document.querySelector("#remote-toggle")?.click();
      setReply("Opened Presenter Remote.");
      return true;
    }
    if (/\b(time portal|open portal|secret portal|2040 portal)\b/.test(cmd)) {
      document.querySelector("#friday-portal-launch")?.click();
      setReply("Opening Friday's 2040 Time Portal!");
      return true;
    }
    if (/\b(present the site|start tour|friday tour|guide me|show me around)\b/.test(cmd)) {
      document.querySelector("#friday-tour-start")?.click();
      return true;
    }
    if (/\b(next stop|next slide)\b/.test(cmd)) {
      document.querySelector("#friday-tour-next")?.click();
      return true;
    }
    if (/\b(previous stop|back stop|previous slide)\b/.test(cmd)) {
      document.querySelector("#friday-tour-prev")?.click();
      return true;
    }
    if (/\b(end tour|stop tour)\b/.test(cmd)) {
      document.querySelector("#friday-tour-end")?.click();
      setReply("Ended Friday's tour.");
      return true;
    }

    // 6. In-Lab Natural Voice Controls!
    // 6a. Qubit Lab
    if (/\b(superposition|hadamard|half and half|both zero and one|apply h)\b/.test(cmd)) {
      goToSection("qubit-lab", "Quantum Qubit Simulator");
      document.querySelector("#gate-h")?.click();
      return true;
    }
    if (/\b(flip qubit|pauli x|quantum not|flip it|apply x)\b/.test(cmd)) {
      document.querySelector("#gate-x")?.click();
      setReply("Flipped the qubit with a Pauli-X gate.");
      return true;
    }
    if (/\b(phase shift|twist phase|spin twist|apply z)\b/.test(cmd)) {
      document.querySelector("#gate-z")?.click();
      setReply("Rotated the qubit phase.");
      return true;
    }
    if (/\b(100 shots|hundred shots|run 100|measure 100|hundred times)\b/.test(cmd)) {
      goToSection("qubit-lab", "Quantum Qubit Simulator");
      document.querySelector("#qubit-100")?.click();
      setReply("Ran 100 quantum measurements!");
      return true;
    }
    if (/\b(measure qubit|measure it|collapse wave|collapse qubit)\b/.test(cmd)) {
      document.querySelector("#qubit-measure")?.click();
      setReply("Measured the qubit!");
      return true;
    }
    if (/\b(reset qubit)\b/.test(cmd)) {
      document.querySelector("#gate-reset")?.click();
      setReply("Reset qubit to zero.");
      return true;
    }

    // 6b. Air-Draw Hologram Studio
    const holoColors = {
      cyan: "#38f2ff", blue: "#38f2ff",
      pink: "#ff4fd8", magenta: "#ff4fd8", red: "#ff4fd8",
      purple: "#a78bfa", violet: "#a78bfa",
      gold: "#fbbf24", yellow: "#fbbf24", orange: "#fbbf24",
      green: "#5af0d2", mint: "#5af0d2"
    };
    for (const [cname, hex] of Object.entries(holoColors)) {
      if (cmd.includes(cname) && /\b(color|colour|draw|paint|pen|brush|glow|neon)\b/.test(cmd)) {
        document.querySelector(`.holo-color[data-color="${hex}"]`)?.click();
        setReply(`Switched hologram brush to ${cname}.`);
        return true;
      }
    }
    if (/\b(mirror mode|symmetry|toggle mirror)\b/.test(cmd)) {
      document.querySelector("#holo-symmetry")?.click();
      setReply("Toggled hologram mirror symmetry.");
      return true;
    }
    if (/\b(clear drawing|erase drawing|clear canvas|clean canvas)\b/.test(cmd)) {
      document.querySelector("#holo-clear")?.click();
      setReply("Cleared the hologram canvas.");
      return true;
    }
    if (/\b(save drawing|download drawing|save hologram|download hologram|save png)\b/.test(cmd)) {
      document.querySelector("#holo-save")?.click();
      setReply("Downloading your hologram as a PNG!");
      return true;
    }

    // 6c. Code-a-Bot Sandbox
    if (/\b(move forward|go forward|step forward|add forward)\b/.test(cmd)) {
      document.querySelector('.code-block-btn[data-cmd="move"]')?.click();
      showCaption("Added: Move Forward");
      return true;
    }
    if (/\b(turn left|go left)\b/.test(cmd)) {
      document.querySelector('.code-block-btn[data-cmd="left"]')?.click();
      showCaption("Added: Turn Left");
      return true;
    }
    if (/\b(turn right|go right)\b/.test(cmd)) {
      document.querySelector('.code-block-btn[data-cmd="right"]')?.click();
      showCaption("Added: Turn Right");
      return true;
    }
    if (/\b(pick up battery|grab battery|collect battery)\b/.test(cmd)) {
      document.querySelector('.code-block-btn[data-cmd="pickup"]')?.click();
      showCaption("Added: Pick Up Battery");
      return true;
    }
    if (/\b(sense wall|check wall|if wall)\b/.test(cmd)) {
      document.querySelector('.code-block-btn[data-cmd="sense"]')?.click();
      showCaption("Added: Sense Obstacle");
      return true;
    }
    if (/\b(run code|run robot|start robot|run program|execute code)\b/.test(cmd)) {
      document.querySelector("#code-run")?.click();
      setReply("Running your robot code!");
      return true;
    }
    if (/\b(undo block|remove last block|undo code)\b/.test(cmd)) {
      document.querySelector("#code-undo")?.click();
      showCaption("Removed last block.");
      return true;
    }
    if (/\b(clear code|clear blocks|reset code)\b/.test(cmd)) {
      document.querySelector("#code-clear")?.click();
      setReply("Cleared all code blocks.");
      return true;
    }
    const lvlMatch = cmd.match(/\blevel\s*(1|2|3|one|two|three)\b/);
    if (lvlMatch) {
      const idx = { "1": 0, one: 0, "2": 1, two: 1, "3": 2, three: 2 }[lvlMatch[1]];
      goToSection("code-bot", `Code-a-Bot Level ${idx + 1}`);
      document.querySelector(`.code-level-btn[data-level="${idx}"]`)?.click();
      return true;
    }

    // 6d. Spot the AI & Quiz
    if (/\b(human wrote|person wrote|real human|vote human)\b/.test(cmd)) {
      document.querySelector('.spot-vote-btn[data-guess="human"]')?.click();
      setReply("Voted Human!");
      return true;
    }
    if (/\b(ai wrote|robot wrote|bot wrote|vote ai)\b/.test(cmd)) {
      document.querySelector('.spot-vote-btn[data-guess="ai"]')?.click();
      setReply("Voted AI!");
      return true;
    }
    if (/\b(next round)\b/.test(cmd)) {
      document.querySelector("#spot-ai-next")?.click();
      return true;
    }
    const quizWordMap = { a: "A", first: "A", "1": "A", one: "A", b: "B", second: "B", "2": "B", two: "B", c: "C", third: "C", "3": "C", three: "C", d: "D", fourth: "D", "4": "D", four: "D" };
    const answerMatch = cmd.match(/\b(?:answer|option|choose|pick|select)\s*(a|b|c|d|first|second|third|fourth|1|2|3|4|one|two|three|four)\b/) || cmd.match(/^(first|second|third|fourth)\s*(?:one|option|answer)?$/);
    if (answerMatch) {
      const letter = quizWordMap[answerMatch[1]];
      const btn = document.querySelector(`.quiz-answer[data-letter="${letter}"]`);
      if (btn && !btn.disabled) {
        btn.click();
        setReply(`Picked option ${letter}.`);
        return true;
      }
    }
    if (/\b(next question|see score|finish quiz)\b/.test(cmd)) {
      const nextBtn = document.querySelector("#quiz-next");
      if (nextBtn && !nextBtn.hidden) { nextBtn.click(); return true; }
    }
    if (/\b(restart quiz|play quiz again|new quiz)\b/.test(cmd)) {
      document.querySelector("#quiz-restart")?.click();
      setReply("Started a fresh 5-question quiz!");
      return true;
    }
    if (/\b(print certificate|save certificate|download certificate)\b/.test(cmd)) {
      document.querySelector("#certificate-print")?.click();
      setReply("Opening certificate print dialog.");
      return true;
    }

    // 6e. Face Reactor & Audience Reactions
    if (/\b(smile reaction|smile burst|happy reaction)\b/.test(cmd)) {
      document.querySelector('.face-demo-btn[data-expr="smile"]')?.click();
      setReply("Triggered smile hologram!");
      return true;
    }
    if (/\b(wow reaction|amazed reaction)\b/.test(cmd)) {
      document.querySelector('.face-demo-btn[data-expr="wow"]')?.click();
      setReply("Triggered amazement surge!");
      return true;
    }
    if (/\b(send rocket|shoot rocket)\b/.test(cmd)) { window.futureTechReact?.("🚀"); return true; }
    if (/\b(mind blown)\b/.test(cmd)) { window.futureTechReact?.("🤯"); return true; }
    if (/\b(clap|applause)\b/.test(cmd)) { window.futureTechReact?.("👏"); return true; }

    // 6f. Robot Studio Models & Plan Builder
    const robotMap = {
      plant: "garden", supply: "carrier", scout: "scout",
      classroom: "helper", buddy: "helper", rescue: "rescue",
      ocean: "ocean", weather: "weather", drone: "weather",
      orbit: "satellite", satellite: "satellite", "jarvis bot": "jarvis"
    };
    if (/\b(build plan|safe plan|build my plan|make plan|build prototype|build idea)\b/.test(cmd)) {
      if (cmd.includes("idea") || cmd.includes("prototype")) {
        goToSection("idea-lab", "Idea Lab");
        document.querySelector("#idea-builder")?.requestSubmit();
        setReply("Built your invention prototype!");
      } else {
        document.querySelector("#robot-build-plan")?.click();
        setReply("Safe robot project plan created!");
      }
      return true;
    }
    for (const [keyword, robotId] of Object.entries(robotMap)) {
      if (cmd.includes(keyword) && /\b(select|show|spin|open|robot|rover|bot|drone|model)\b/.test(cmd)) {
        goToSection("robot-studio", `${keyword} 3D robot`);
        document.querySelector(`.robot-model-choice[data-robot="${robotId}"]`)?.click();
        return true;
      }
    }

    // 7. Universal Explicit Click ("click ...", "press ...", "tap ...")
    if (/^(click|press|tap|hit|push|select)\s+(.+)/.test(cmd)) {
      const target = cmd.replace(/^(click|press|tap|hit|push|select)\s+/, "").trim();
      if (clickBySpokenName(target)) return true;
    }

    // 8. Layman Section Navigation (every section with everyday synonyms)
    const routes = [
      { keys: ["earthrise", "moon surface", "lunar", "watch earth", "moon landing", "dust"], id: "earthrise", name: "SELENE Earthrise" },
      { keys: ["trajectory", "flight path", "moon trip", "earth to moon", "384", "rocket path"], id: "trajectory", name: "Earth to Moon Trajectory" },
      { keys: ["face reactor", "expression", "smile camera", "emotion"], id: "face-reactor", name: "Live Face-Expression Reactor" },
      { keys: ["mission reel", "log reel", "sideways reel", "first steps", "base tranquillity"], id: "mission-reel", name: "Sideways Mission Log Reel" },
      { keys: ["boarding pass", "lunar mission", "orbiter", "lander", "resident", "ticket", "countdown"], id: "lunar-boarding", name: "Lunar Mission & Boarding Pass" },
      { keys: ["train ai", "neural network", "lander brain", "synapse", "train brain"], id: "ai-trainer", name: "Train-an-AI Neural Network" },
      { keys: ["rover run", "crater run", "rover game", "ice game", "pilot rover", "play game"], id: "rover-game", name: "Lunar Rover Crater Run" },
      { keys: ["binary", "cipher", "ascii", "encrypt", "bit stream", "secret code"], id: "cipher-lab", name: "Binary & Quantum Cipher Lab" },
      { keys: ["laser", "deep space", "mars delay", "jupiter", "speed of light", "comms"], id: "laser-comms", name: "Deep-Space Laser Comms Simulator" },
      { keys: ["energy grid", "clean energy", "power grid", "solar", "wind", "blackout"], id: "energy-grid", name: "Smart-City Clean Energy Grid" },
      { keys: ["base tranquillity", "3d base", "lunar base", "outpost", "diorama", "habitat"], id: "base-diorama", name: "3D Base Tranquillity Diorama" },
      { keys: ["dust shield", "moon dust", "clean solar", "electrostatic", "zap dust"], id: "dust-shield", name: "Electrodynamic Moon-Dust Shield" },
      { keys: ["agentic", "mission planner", "ai agent", "autonomous agent", "run agent"], id: "agentic-ai", name: "Agentic AI Mission Planner" },
      { keys: ["drone swarm", "swarm ai", "physical ai", "lidar mapper", "drones"], id: "drone-swarm", name: "Physical AI Drone Swarm" },
      { keys: ["power beaming", "orbital ai", "wireless power", "shadow crater", "relay mirror"], id: "power-beaming", name: "Orbital AI & Power-Beaming Lab" },
      { keys: ["audience poll", "hall of fame", "leaderboard", "live vote", "debate"], id: "live-stage", name: "Live Audience Poll & Hall of Fame" },
      { keys: ["3d cards", "card deck", "flip cards", "holo cards", "3d deck", "3d scroll"], id: "holo-cards-3d", name: "3D Future Card Deck" },
      { keys: ["arcade", "mini games", "small games", "games hub", "more games"], id: "mini-arcade", name: "Future.Tech Mini-Games Arcade" },
      { keys: ["neural", "brain tech", "mind control", "future tech", "hologram deck", "quantum deck"], id: "neural-tech", name: "Neural & Future Tech" },
      { keys: ["robot studio", "3d robot", "3d studio", "spin robot", "robot maker"], id: "robot-studio", name: "3D Robot Studio" },
      { keys: ["code a bot", "code bot", "coding game", "block coding", "sandbox", "program robot", "play coding"], id: "code-bot", name: "Code-a-Bot Sandbox" },
      { keys: ["qubit", "quantum lab", "quantum simulator", "bloch"], id: "qubit-lab", name: "Quantum Qubit Simulator" },
      { keys: ["holo draw", "air draw", "draw", "paint", "sketch", "doodle", "art studio", "canvas"], id: "holo-draw", name: "Air-Draw Hologram Studio" },
      { keys: ["jarvis", "chatbot", "ask bot", "chat"], id: "jarvis", name: "JARVIS Tech Guide" },
      { keys: ["artificial intelligence", "ai section", "thinking machines", "go to ai", "about ai"], id: "ai", name: "Artificial Intelligence" },
      { keys: ["robots", "automation", "helper machines"], id: "robots", name: "Robots & Automation" },
      { keys: ["smart cities", "smart earth", "3d globe", "earth globe", "space", "cities", "satellites"], id: "cities", name: "Space & 3D Smart Earth" },
      { keys: ["timeline", "history", "1946", "1969", "2040", "past"], id: "timeline", name: "Technology Timeline" },
      { keys: ["impact", "advantages", "disadvantages", "pros and cons", "good and bad"], id: "impact", name: "Technology Impact" },
      { keys: ["cyber", "password", "hacker", "security", "passphrase"], id: "cyber-lab", name: "Password Cyber Lab" },
      { keys: ["spot ai", "spot the ai", "human or ai", "human vs ai", "guessing game", "detective"], id: "spot-ai", name: "Spot the AI Game" },
      { keys: ["quiz", "test me", "trivia", "certificate", "challenge"], id: "tech-quiz", name: "Interactive Tech Quiz" },
      { keys: ["mission", "today challenge", "real world tasks"], id: "missions", name: "Daily Missions" },
      { keys: ["passport", "badges", "achievements", "rewards", "rank"], id: "passport", name: "Explorer Passport" },
      { keys: ["idea lab", "invent", "invention", "prototype", "project maker"], id: "idea-lab", name: "Idea Lab" },
      { keys: ["path finder", "career", "future job", "what should i be"], id: "path-finder", name: "Career Path Finder" },
      { keys: ["home", "future core", "main hero"], id: "home", name: "Future.Tech Home" }
    ];
    for (const route of routes) {
      if (route.keys.some(k => cmd.includes(k))) {
        if (goToSection(route.id, route.name)) return true;
      }
    }

    // 9. Try fuzzy-clicking a button directly if user just said a button's name
    if (cmd.split(" ").length <= 4 && clickBySpokenName(cmd)) return true;

    return false;
  };

  // Full Pipeline: supports multi-command chaining + unlimited layman Q&A fallback
  const handleUnlimitedSpeech = raw => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    commandCount++;
    transcriptEl.textContent = `You said: "${trimmed}"`;

    // Split multi-commands like "make it dark and turn on warp drive"
    const isDirectQuery = /^(ask jarvis|my name is|test password|my problem is|what|why|how|who|explain)/i.test(cleanUtterance(trimmed));
    const parts = isDirectQuery ? [trimmed] : trimmed.split(/\s+(?:and then|then|also|and)\s+/i).filter(Boolean);

    let handledAny = false;
    for (const part of parts) {
      if (runSingleIntent(part)) handledAny = true;
    }

    // If nothing matched as an action, answer naturally using the Unlimited Layman Q&A Engine!
    if (!handledAny) {
      const answer = answerAnyQuestion(trimmed);
      setReply(answer);
    }
    statusEl.textContent = `Unlimited Voice OS active · ${commandCount} interaction${commandCount === 1 ? "" : "s"} handled.`;
  };

  // Allow typing natural layman commands inside the panel too (great for testing or mic-less devices!)
  typeForm?.addEventListener("submit", e => {
    e.preventDefault();
    const val = typeInput?.value.trim();
    if (!val) return;
    typeInput.value = "";
    handleUnlimitedSpeech(val);
    window.futureTechUnlock?.("voice");
  });

  if (!SpeechRecognition) {
    listenBtn.disabled = true;
    statusEl.textContent = "Live mic needs Chrome, Edge, or Safari—you can still type any natural command above!";
    return;
  }

  const createRecognition = () => {
    const rec = new SpeechRecognition();
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 2;
    rec.lang = langSelect?.value || "en-IN";

    rec.onstart = () => {
      fab.classList.add("is-listening");
      fabLabel.textContent = isPaused ? "Paused…" : "Listening ∞";
      listenBtn.setAttribute("aria-pressed", "true");
      listenBtn.textContent = "⏹️ Stop Unlimited Mic";
      statusEl.textContent = "Unlimited listening ON — speak normally in everyday English or Hinglish!";
      showCaption("🎙️ Listening… speak naturally", true);
    };

    rec.onresult = event => {
      if (window.speechSynthesis?.speaking || performance.now() < ignoreUntil) return;
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          handleUnlimitedSpeech(transcript);
        } else {
          interim += transcript;
        }
      }
      if (interim) {
        transcriptEl.textContent = `Hearing: "${interim}…"`;
        showCaption(`🎙️ "${interim}…"`, true);
      }
    };

    rec.onerror = event => {
      if (event.error === "no-speech" || event.error === "aborted") return;
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        stopListening();
        statusEl.textContent = "Microphone blocked. Allow mic permission in your browser bar, or type commands above.";
      } else {
        statusEl.textContent = `Reconnecting mic (${event.error})…`;
      }
    };

    // Unlimited Auto-Restart: never drops out after silence or browser timeout!
    rec.onend = () => {
      if (!wantListening) return;
      window.clearTimeout(restartTimer);
      restartTimer = window.setTimeout(() => {
        if (!wantListening) return;
        try { rec.start(); } catch {
          try {
            recognition = createRecognition();
            recognition.start();
          } catch { /* retry on next interaction */ }
        }
      }, 240);
    };

    return rec;
  };

  recognition = createRecognition();

  langSelect?.addEventListener("change", () => {
    if (recognition) recognition.lang = langSelect.value;
    if (wantListening) {
      try { recognition.stop(); } catch { /* auto-restarts with new lang */ }
    }
  });

  const startListening = () => {
    wantListening = true;
    isPaused = false;
    window.clearTimeout(restartTimer);
    try { recognition.start(); } catch { /* already running */ }
  };

  const stopListening = () => {
    wantListening = false;
    isPaused = false;
    stopAutoScroll();
    window.clearTimeout(restartTimer);
    try { recognition?.stop(); } catch { /* ignore */ }
    fab.classList.remove("is-listening");
    fabLabel.textContent = "Voice OS ∞";
    listenBtn.setAttribute("aria-pressed", "false");
    listenBtn.textContent = "🎙️ Start Unlimited Mic";
    statusEl.textContent = "Microphone is off. Tap Start Unlimited Mic anytime.";
    if (captionBox) captionBox.hidden = true;
  };

  listenBtn.addEventListener("click", () => {
    if (wantListening) {
      stopListening();
    } else {
      startListening();
      setReply("Unlimited voice control is active. Talk to me in normal everyday language!");
      window.futureTechUnlock?.("voice");
    }
  });
}

function setupTipsChatbot() {
  const fab = document.querySelector("#tips-bot-fab");
  const panel = document.querySelector("#tips-bot-panel");
  const closeBtn = document.querySelector("#tips-bot-close");
  const clearBtn = document.querySelector("#tips-bot-clear");
  const messages = document.querySelector("#tips-bot-messages");
  const form = document.querySelector("#tips-bot-form");
  const input = document.querySelector("#tips-bot-input");
  const chips = document.querySelectorAll("[data-tip-topic]");
  if (!fab || !panel || !messages || !form || !input) return;

  const tipLibrary = {
    ai: [
      "✨ AI Tip — Give Context + Role: Instead of 'Explain gravity', try 'Explain gravity to a Class 7 student using a basketball example.'",
      "✨ AI Tip — Fact-Check Everything: AI predicts likely words, not guaranteed facts. Always verify dates, math, and science with a trusted textbook or site.",
      "✨ AI Tip — Step-by-Step Reasoning: Add 'Think step by step before giving the final answer' to help AI solve logic and math puzzles accurately."
    ],
    safety: [
      "🛡️ Safety Tip — Passphrases Beat Passwords: Combine 4 random words like 'Blue-Rocket-Mango-42!'—easy to remember, super hard to crack.",
      "🛡️ Safety Tip — Check the URL Lock & Domain: Phishing sites often swap one letter (like 'g00gle.com'). Always inspect the web address before logging in.",
      "🛡️ Safety Tip — Keep Personal Info Private: Never paste your home address, phone number, school ID, or passwords into public AI chats."
    ],
    study: [
      "📚 Study Trick — The Feynman Technique: Learn a tech concept, then explain it out loud in simple words as if teaching a younger friend. Gaps appear instantly!",
      "📚 Study Trick — 25/5 Focus Sprints: Study with zero phone notifications for 25 minutes, then take a 5-minute stretch break to lock memories in.",
      "📚 Study Trick — Active Recall: Close your notes and write down 3 things you remember before re-reading. Testing yourself beats highlighting."
    ],
    coding: [
      "💻 Coding Tip — Rubber Duck Debugging: Stuck on a bug? Explain your code line-by-line out loud to a desk toy—you'll often spot the typo mid-sentence!",
      "💻 Coding Tip — Console Log Early: Print variable values at each step so you know *where* data changes unexpectedly instead of guessing.",
      "💻 Coding Tip — Keyboard Power: Use Ctrl/Cmd + D to select matching words and Ctrl/Cmd + / to toggle comments in almost every code editor."
    ],
    voice: [
      "🎙️ Voice Shortcut — Click 'Voice Control' at the bottom-left and say: 'Go to Robot Studio', 'Dark mode', 'Select Rescue Rover', or 'Build plan'!",
      "🎙️ Voice Quiz Trick — In the Tech Quiz section, you can say 'Answer A', 'Answer B', 'Answer C', or 'Answer D', followed by 'Next question'!",
      "🎙️ Voice JARVIS Trick — Say 'Ask JARVIS how quantum bits work' from anywhere on the page to jump straight to JARVIS with your question!"
    ]
  };

  const tipCounters = { ai: 0, safety: 0, study: 0, coding: 0, voice: 0 };

  const appendMsg = (sender, text) => {
    const bubble = document.createElement("div");
    bubble.className = `tips-msg tips-msg--${sender}`;
    const p = document.createElement("p");
    p.textContent = text;
    bubble.appendChild(p);
    messages.appendChild(bubble);
    messages.scrollTop = messages.scrollHeight;
  };

  const getNextTip = category => {
    const list = tipLibrary[category];
    const index = tipCounters[category] % list.length;
    tipCounters[category] += 1;
    return list[index];
  };

  const replyToQuery = query => {
    const q = query.toLowerCase();
    if (q.includes("voice") || q.includes("command") || q.includes("mic")) return getNextTip("voice");
    if (q.includes("password") || q.includes("safe") || q.includes("hack") || q.includes("phish") || q.includes("privacy")) return getNextTip("safety");
    if (q.includes("code") || q.includes("coding") || q.includes("program") || q.includes("bug") || q.includes("javascript")) return getNextTip("coding");
    if (q.includes("study") || q.includes("exam") || q.includes("learn") || q.includes("memory") || q.includes("focus")) return getNextTip("study");
    if (q.includes("ai") || q.includes("prompt") || q.includes("chatgpt") || q.includes("jarvis")) return getNextTip("ai");
    if (q.includes("robot")) return "🤖 Robotics Tip — Always test robot motors with wheels lifted off the desk first, and keep a physical kill-switch easy to reach!";
    if (q.includes("energy") || q.includes("battery")) return "⚡ Tech Tip — Lowering screen brightness by 20% and enabling Dark Mode on OLED screens can noticeably extend battery life.";

    const allCategories = Object.keys(tipLibrary);
    const randomCat = allCategories[Math.floor(Math.random() * allCategories.length)];
    return `${getNextTip(randomCat)}\n\n(Tip: Tap any topic chip below for more specific tricks!)`;
  };

  const togglePanel = open => {
    panel.hidden = !open;
    fab.setAttribute("aria-expanded", String(open));
    if (open) input.focus();
  };

  fab.addEventListener("click", () => togglePanel(panel.hidden));
  closeBtn?.addEventListener("click", () => togglePanel(false));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !panel.hidden) togglePanel(false);
  });

  clearBtn?.addEventListener("click", () => {
    messages.innerHTML = `<div class="tips-msg tips-msg--bot"><p>Chat refreshed! Tap a topic chip or ask me for a fresh tech tip or trick.</p></div>`;
  });

  chips.forEach(chip => {
    chip.addEventListener("click", () => {
      const topic = chip.dataset.tipTopic;
      appendMsg("user", chip.textContent.trim());
      setTimeout(() => appendMsg("bot", getNextTip(topic)), 220);
    });
  });

  form.addEventListener("submit", e => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    appendMsg("user", text);
    input.value = "";
    setTimeout(() => appendMsg("bot", replyToQuery(text)), 260);
  });
}



/* =========================================================
   WEB AUDIO SYNTHESIZER (SFX + OPTIONAL AMBIENT HUM)
   ========================================================= */
function setupSoundEngine() {
  const toggleBtn = document.querySelector("#sfx-toggle");
  const iconEl = document.querySelector("#sfx-toggle-icon");
  const labelEl = document.querySelector("#sfx-toggle-label");
  const ambientBtn = document.querySelector("#remote-ambient");

  let sfxEnabled = true;
  try {
    const saved = localStorage.getItem("future-tech-sfx");
    if (saved === "off") sfxEnabled = false;
  } catch { /* ignore */ }

  let ctx = null;
  let ambientOsc = null;
  let ambientGain = null;
  let ambientOn = false;

  const getCtx = () => {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) ctx = new AudioCtx();
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  };

  const playTone = (freq, duration, type = "sine", vol = 0.06, delay = 0, freqEnd = null) => {
    if (!sfxEnabled) return;
    const audio = getCtx();
    if (!audio) return;
    try {
      const now = audio.currentTime + delay;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (freqEnd) osc.frequency.exponentialRampToValueAtTime(freqEnd, now + duration);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch { /* ignore audio errors */ }
  };

  const playSfx = name => {
    if (!sfxEnabled) return;
    if (name === "click") playTone(560, 0.055, "triangle", 0.045, 0, 720);
    else if (name === "step") playTone(380, 0.06, "sine", 0.04, 0, 460);
    else if (name === "correct") {
      playTone(523.25, 0.12, "sine", 0.06, 0);
      playTone(659.25, 0.16, "sine", 0.06, 0.09);
    } else if (name === "wrong") {
      playTone(250, 0.14, "sawtooth", 0.035, 0, 175);
    } else if (name === "win" || name === "badge") {
      playTone(523.25, 0.12, "triangle", 0.06, 0);
      playTone(659.25, 0.12, "triangle", 0.06, 0.09);
      playTone(783.99, 0.14, "triangle", 0.06, 0.18);
      playTone(1046.5, 0.28, "sine", 0.065, 0.27);
    } else if (name === "confetti") {
      playTone(440, 0.1, "triangle", 0.05, 0, 880);
      playTone(660, 0.16, "sine", 0.05, 0.08, 1100);
    } else if (name === "warp") {
      playTone(95, 0.42, "sawtooth", 0.04, 0, 760);
      playTone(190, 0.46, "sine", 0.05, 0.04, 1280);
    } else if (name === "holo") {
      playTone(587.33, 0.14, "sine", 0.045, 0, 880);
      playTone(880, 0.22, "triangle", 0.04, 0.07, 1318.5);
    } else if (name === "neural") {
      playTone(740, 0.09, "sine", 0.04, 0, 1110);
      playTone(1110, 0.14, "sine", 0.035, 0.06, 980);
    } else if (name === "measure") {
      playTone(920, 0.11, "triangle", 0.055, 0, 320);
      playTone(480, 0.2, "sine", 0.05, 0.09, 640);
    } else if (name === "react") {
      playTone(620, 0.08, "sine", 0.04, 0, 990);
    }
  };

  const updateSfxUI = () => {
    if (!toggleBtn) return;
    toggleBtn.setAttribute("aria-pressed", String(sfxEnabled));
    toggleBtn.setAttribute("aria-label", sfxEnabled ? "Mute sound effects" : "Enable sound effects");
    if (iconEl) iconEl.textContent = sfxEnabled ? "🔊" : "🔇";
    if (labelEl) labelEl.textContent = sfxEnabled ? "SFX" : "Muted";
  };

  const setSfx = enabled => {
    sfxEnabled = Boolean(enabled);
    updateSfxUI();
    try { localStorage.setItem("future-tech-sfx", sfxEnabled ? "on" : "off"); } catch { /* ignore */ }
    if (sfxEnabled) playSfx("click");
  };

  toggleBtn?.addEventListener("click", () => setSfx(!sfxEnabled));
  updateSfxUI();

  // Optional gentle ambient space hum toggle
  const setAmbient = on => {
    ambientOn = Boolean(on);
    if (ambientBtn) {
      ambientBtn.setAttribute("aria-pressed", String(ambientOn));
      ambientBtn.textContent = ambientOn ? "🎵 Ambient Hum: On" : "🎵 Ambient Hum: Off";
    }
    if (ambientOn) {
      const audio = getCtx();
      if (!audio) return;
      try {
        ambientOsc = audio.createOscillator();
        ambientGain = audio.createGain();
        ambientOsc.type = "sine";
        ambientOsc.frequency.setValueAtTime(110, audio.currentTime);
        ambientGain.gain.setValueAtTime(0.0001, audio.currentTime);
        ambientGain.gain.linearRampToValueAtTime(0.018, audio.currentTime + 0.6);
        ambientOsc.connect(ambientGain);
        ambientGain.connect(audio.destination);
        ambientOsc.start();
      } catch { /* ignore */ }
    } else if (ambientOsc) {
      try {
        const audio = getCtx();
        if (ambientGain && audio) ambientGain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.25);
        ambientOsc.stop((audio?.currentTime || 0) + 0.28);
      } catch { /* ignore */ }
      ambientOsc = null;
      ambientGain = null;
    }
  };
  ambientBtn?.addEventListener("click", () => setAmbient(!ambientOn));

  // Soft UI click sound for interactive buttons
  document.addEventListener("click", event => {
    const btn = event.target.closest("button, .button");
    if (!btn || btn.id === "sfx-toggle" || btn.classList.contains("quiz-answer") || btn.classList.contains("spot-vote-btn")) return;
    playSfx("click");
  }, { passive: true });

  window.futureTechSfx = playSfx;
  window.futureTechSetSfx = setSfx;
}

/* =========================================================
   ACHIEVEMENT BADGES & EXPLORER PASSPORT
   ========================================================= */
function setupPassport() {
  const grid = document.querySelector("#passport-grid");
  const countEl = document.querySelector("#passport-count");
  const rankEl = document.querySelector("#passport-rank");
  const progress = document.querySelector("#passport-progress");
  const progressBar = document.querySelector("#passport-progress-bar");
  const resetBtn = document.querySelector("#passport-reset");
  const toast = document.querySelector("#badge-toast");
  const toastIcon = document.querySelector("#badge-toast-icon");
  const toastTitle = document.querySelector("#badge-toast-title");
  const certBadgesWrap = document.querySelector("#certificate-badges-wrap");
  const certBadges = document.querySelector("#certificate-badges");

  const badgeMeta = {
    quiz: { icon: "🏆", title: "Quiz Master" },
    voice: { icon: "🎙️", title: "Voice Commander" },
    hand: { icon: "✋", title: "Hand Wizard" },
    robot: { icon: "🤖", title: "Robot Architect" },
    cyber: { icon: "🛡️", title: "Cyber Guardian" },
    detective: { icon: "🕵️", title: "AI Detective" },
    time: { icon: "🌌", title: "Time Traveler" },
    eye: { icon: "👁️", title: "Eye Navigator" },
    qubit: { icon: "⚛️", title: "Quantum Explorer" },
    holo: { icon: "🎨", title: "Holo Artist" },
    lunar: { icon: "🛰️", title: "Lunar Pilot" },
    neural: { icon: "🧠", title: "Neural Trainer" },
    power: { icon: "⚡", title: "Power Architect" },
    swarm: { icon: "🛸", title: "Swarm Commander" },
    arcade: { icon: "🎮", title: "Arcade Champion" }
  };

  let unlocked = new Set();
  try {
    const saved = JSON.parse(localStorage.getItem("future-tech-badges") || "[]");
    if (Array.isArray(saved)) saved.forEach(id => { if (badgeMeta[id]) unlocked.add(id); });
  } catch { /* ignore */ }

  let toastTimer = null;

  const renderCertBadges = () => {
    if (!certBadgesWrap || !certBadges) return;
    const list = [...unlocked];
    certBadgesWrap.hidden = list.length === 0;
    certBadges.replaceChildren(...list.map(id => {
      const span = document.createElement("span");
      span.textContent = `${badgeMeta[id].icon} ${badgeMeta[id].title}`;
      return span;
    }));
  };

  const renderPassport = () => {
    const total = Object.keys(badgeMeta).length;
    const done = unlocked.size;
    if (countEl) countEl.textContent = `${done} / ${total} BADGES UNLOCKED`;
    if (progress) progress.setAttribute("aria-valuenow", String(done));
    if (progressBar) progressBar.style.width = `${(done / total) * 100}%`;
    if (rankEl) {
      rankEl.textContent = done >= 7 ? "FUTURE LEGEND" : done >= 5 ? "TECH PIONEER" : done >= 3 ? "LAB INVENTOR" : done >= 1 ? "RISING EXPLORER" : "CURIOUS NEWCOMER";
    }
    grid?.querySelectorAll(".badge-card").forEach(card => {
      const has = unlocked.has(card.dataset.badge);
      card.classList.toggle("is-unlocked", has);
      const state = card.querySelector(".badge-state");
      if (state) state.textContent = has ? "UNLOCKED ✓" : "LOCKED";
    });
    renderCertBadges();
  };

  const unlockBadge = id => {
    if (!badgeMeta[id] || unlocked.has(id)) return;
    unlocked.add(id);
    try { localStorage.setItem("future-tech-badges", JSON.stringify([...unlocked])); } catch { /* ignore */ }
    renderPassport();
    window.futureTechSfx?.("badge");
    if (toast && toastIcon && toastTitle) {
      toastIcon.textContent = badgeMeta[id].icon;
      toastTitle.textContent = badgeMeta[id].title;
      toast.hidden = false;
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => { toast.hidden = true; }, 3400);
    }
  };

  resetBtn?.addEventListener("click", () => {
    unlocked.clear();
    try { localStorage.removeItem("future-tech-badges"); } catch { /* ignore */ }
    renderPassport();
  });

  window.futureTechUnlock = unlockBadge;
  window.futureTechRenderCertBadges = renderCertBadges;
  renderPassport();
}

/* =========================================================
   INTERACTIVE MINI-CODING SANDBOX ("CODE A BOT")
   ========================================================= */
function setupCodeBot() {
  const gridEl = document.querySelector("#code-bot-grid");
  const queueEl = document.querySelector("#code-queue");
  const countEl = document.querySelector("#code-queue-count");
  const statusEl = document.querySelector("#code-bot-status");
  const runBtn = document.querySelector("#code-run");
  const resetBtn = document.querySelector("#code-reset-pos");
  const undoBtn = document.querySelector("#code-undo");
  const clearBtn = document.querySelector("#code-clear");
  const levelBtns = [...document.querySelectorAll(".code-level-btn")];
  const paletteBtns = [...document.querySelectorAll(".code-block-btn")];
  if (!gridEl || !queueEl || !runBtn) return;

  const levels = [
    {
      name: "Level 1 · First Steps",
      start: { x: 0, y: 2, dir: 1 }, // 0=Up, 1=Right, 2=Down, 3=Left
      goal: { x: 4, y: 2 },
      walls: ["2,1", "2,3"],
      batteries: []
    },
    {
      name: "Level 2 · Maze Runner",
      start: { x: 0, y: 4, dir: 0 },
      goal: { x: 4, y: 0 },
      walls: ["1,4", "1,3", "1,2", "3,0", "3,1", "3,2"],
      batteries: []
    },
    {
      name: "Level 3 · Energy Collector",
      start: { x: 0, y: 4, dir: 1 },
      goal: { x: 4, y: 0 },
      walls: ["1,3", "2,3", "2,1", "3,1"],
      batteries: ["2,4", "4,2"]
    }
  ];

  const cmdLabels = {
    move: "⬆️ Forward",
    left: "↩️ Turn Left",
    right: "↪️ Turn Right",
    sense: "📡 If Wall → Right",
    pickup: "⚡ Pick Up"
  };
  const dirArrows = ["▲", "▶", "▼", "◀"];
  const dirVec = [[0, -1], [1, 0], [0, 1], [-1, 0]];

  let levelIndex = 0;
  let bot = { ...levels[0].start };
  let remainingBatteries = new Set(levels[0].batteries);
  let program = [];
  let isRunning = false;
  let runToken = 0;

  const renderGrid = () => {
    const lv = levels[levelIndex];
    const walls = new Set(lv.walls);
    const cells = [];
    for (let y = 0; y < 5; y++) {
      for (let x = 0; x < 5; x++) {
        const key = `${x},${y}`;
        const cell = document.createElement("div");
        cell.className = "code-cell";
        if (walls.has(key)) {
          cell.classList.add("is-wall");
          cell.textContent = "🧱";
        } else if (bot.x === x && bot.y === y) {
          cell.classList.add("is-bot");
          cell.textContent = "🤖";
          const arrow = document.createElement("span");
          arrow.className = "code-bot-arrow";
          arrow.textContent = dirArrows[bot.dir];
          cell.appendChild(arrow);
        } else if (lv.goal.x === x && lv.goal.y === y) {
          cell.classList.add("is-goal");
          cell.textContent = "🏁";
        } else if (remainingBatteries.has(key)) {
          cell.textContent = "⚡";
        }
        cells.push(cell);
      }
    }
    gridEl.replaceChildren(...cells);
  };

  const renderQueue = (activeIdx = -1) => {
    if (countEl) countEl.textContent = String(program.length);
    if (!program.length) {
      queueEl.innerHTML = '<li style="color:#7e90ba;font-size:.66rem;">Your code blocks will appear here…</li>';
      return;
    }
    queueEl.replaceChildren(...program.map((cmd, idx) => {
      const li = document.createElement("li");
      li.className = `code-queue-item${idx === activeIdx ? " is-active-step" : ""}`;
      li.textContent = `${idx + 1}. ${cmdLabels[cmd]}`;
      li.title = "Click to remove block";
      li.addEventListener("click", () => {
        if (isRunning) return;
        program.splice(idx, 1);
        renderQueue();
      });
      return li;
    }));
  };

  const setStatus = (msg, type = "") => {
    statusEl.textContent = msg;
    statusEl.className = `code-bot-status${type ? ` is-${type}` : ""}`;
  };

  const resetBot = (keepStatus = false) => {
    runToken++;
    isRunning = false;
    runBtn.disabled = false;
    const lv = levels[levelIndex];
    bot = { ...lv.start };
    remainingBatteries = new Set(lv.batteries);
    renderGrid();
    renderQueue(-1);
    if (!keepStatus) setStatus(`${lv.name}: Reach 🏁${lv.batteries.length ? " after picking up all ⚡ batteries" : ""}!`);
  };

  levelBtns.forEach(btn => btn.addEventListener("click", () => {
    levelIndex = Number(btn.dataset.level) || 0;
    levelBtns.forEach(b => {
      const active = b === btn;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-pressed", String(active));
    });
    program = [];
    resetBot();
  }));

  paletteBtns.forEach(btn => btn.addEventListener("click", () => {
    if (isRunning) return;
    if (program.length >= 24) {
      setStatus("Program limit reached (24 blocks). Remove a block or run your code!", "error");
      return;
    }
    program.push(btn.dataset.cmd);
    renderQueue();
  }));

  undoBtn?.addEventListener("click", () => {
    if (isRunning || !program.length) return;
    program.pop();
    renderQueue();
  });
  clearBtn?.addEventListener("click", () => {
    program = [];
    resetBot();
  });
  resetBtn?.addEventListener("click", () => resetBot());

  const wait = ms => new Promise(resolve => window.setTimeout(resolve, ms));

  runBtn.addEventListener("click", async () => {
    if (isRunning) return;
    if (!program.length) {
      setStatus("Add at least one command block first!", "error");
      return;
    }
    resetBot(true);
    const myRun = ++runToken;
    isRunning = true;
    runBtn.disabled = true;
    const lv = levels[levelIndex];
    const walls = new Set(lv.walls);
    setStatus("Running your algorithm…");

    for (let i = 0; i < program.length; i++) {
      if (myRun !== runToken) return;
      const cmd = program[i];
      renderQueue(i);

      if (cmd === "left") {
        bot.dir = (bot.dir + 3) % 4;
        window.futureTechSfx?.("step");
      } else if (cmd === "right") {
        bot.dir = (bot.dir + 1) % 4;
        window.futureTechSfx?.("step");
      } else if (cmd === "sense") {
        const [dx, dy] = dirVec[bot.dir];
        const nx = bot.x + dx;
        const ny = bot.y + dy;
        const blocked = nx < 0 || nx > 4 || ny < 0 || ny > 4 || walls.has(`${nx},${ny}`);
        if (blocked) {
          bot.dir = (bot.dir + 1) % 4;
          setStatus("📡 Obstacle sensed ahead → Turned Right!");
        } else {
          setStatus("📡 Path is clear ahead!");
        }
        window.futureTechSfx?.("step");
      } else if (cmd === "pickup") {
        const key = `${bot.x},${bot.y}`;
        if (remainingBatteries.has(key)) {
          remainingBatteries.delete(key);
          setStatus("⚡ Picked up an energy battery!");
          window.futureTechSfx?.("correct");
        } else {
          setStatus("No battery on this square to pick up.");
        }
      } else if (cmd === "move") {
        const [dx, dy] = dirVec[bot.dir];
        const nx = bot.x + dx;
        const ny = bot.y + dy;
        if (nx < 0 || nx > 4 || ny < 0 || ny > 4 || walls.has(`${nx},${ny}`)) {
          window.futureTechSfx?.("wrong");
          setStatus("💥 Bump! The robot hit a wall or edge. Try turning first or using Sense Obstacle.", "error");
          isRunning = false;
          runBtn.disabled = false;
          return;
        }
        bot.x = nx;
        bot.y = ny;
        window.futureTechSfx?.("step");
      }

      renderGrid();
      await wait(340);

      if (bot.x === lv.goal.x && bot.y === lv.goal.y && remainingBatteries.size === 0) {
        setStatus("🎉 Mission Complete! Your algorithm guided the robot to the goal!", "win");
        window.futureTechSfx?.("win");
        window.futureTechUnlock?.("robot");
        isRunning = false;
        runBtn.disabled = false;
        return;
      }
    }

    if (bot.x === lv.goal.x && bot.y === lv.goal.y && remainingBatteries.size > 0) {
      setStatus("Almost! You reached the flag, but forgot to ⚡ Pick Up all batteries first.", "error");
      window.futureTechSfx?.("wrong");
    } else {
      setStatus("Program finished, but the robot didn't reach 🏁 yet. Add more steps!", "error");
      window.futureTechSfx?.("wrong");
    }
    isRunning = false;
    runBtn.disabled = false;
  });

  resetBot();
}

/* =========================================================
   LIVE PASSWORD STRENGTH & CYBER-SAFETY TESTER
   ========================================================= */
function setupCyberLab() {
  const input = document.querySelector("#cyber-password-input");
  const eyeBtn = document.querySelector("#cyber-eye-btn");
  const ratingEl = document.querySelector("#cyber-rating");
  const entropyEl = document.querySelector("#cyber-entropy");
  const meter = document.querySelector("#cyber-meter");
  const meterBar = document.querySelector("#cyber-meter-bar");
  const crackEl = document.querySelector("#cyber-crack-time");
  const tipEl = document.querySelector("#cyber-tip-box");
  const checklist = document.querySelector("#cyber-checklist");
  const presets = document.querySelectorAll("[data-pw-demo]");
  if (!input || !ratingEl || !meterBar || !crackEl) return;

  const formatCrackTime = seconds => {
    if (seconds < 1) return "Instantly (< 1 second)";
    if (seconds < 60) return `${Math.round(seconds)} seconds`;
    if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`;
    if (seconds < 86400) return `${Math.round(seconds / 3600)} hours`;
    if (seconds < 86400 * 30) return `${Math.round(seconds / 86400)} days`;
    if (seconds < 86400 * 365) return `${Math.round(seconds / (86400 * 30))} months`;
    const years = seconds / (86400 * 365);
    if (years < 1000) return `${Math.round(years)} years`;
    if (years < 1e6) return `${Math.round(years / 1000)} thousand years`;
    if (years < 1e9) return `${Math.round(years / 1e6)} million years`;
    return "Centuries+ (Virtually unbreakable)";
  };

  const evaluate = pw => {
    if (!pw) {
      ratingEl.textContent = "Start typing…";
      entropyEl.textContent = "0 bits of entropy";
      meter.setAttribute("aria-valuenow", "0");
      meterBar.style.width = "0%";
      crackEl.textContent = "—";
      checklist?.querySelectorAll("li").forEach(li => {
        li.classList.remove("is-pass");
        const i = li.querySelector("i");
        if (i) i.textContent = "○";
      });
      return;
    }

    const hasLower = /[a-z]/.test(pw);
    const hasUpper = /[A-Z]/.test(pw);
    const hasNum = /[0-9]/.test(pw);
    const hasSym = /[^A-Za-z0-9]/.test(pw);
    const isLong = pw.length >= 12;
    const isCommon = /(password|123456|qwerty|admin|letmein|apple123|welcome|abcdef)/i.test(pw);

    let pool = 0;
    if (hasLower) pool += 26;
    if (hasUpper) pool += 26;
    if (hasNum) pool += 10;
    if (hasSym) pool += 32;
    pool = Math.max(pool, 10);

    let entropy = pw.length * Math.log2(pool);
    if (isCommon) entropy = Math.min(entropy, 22);
    const bits = Math.round(entropy);

    // Assume fast offline attacker trying 10 billion guesses/sec
    const guesses = Math.pow(2, Math.min(entropy, 100));
    const seconds = guesses / 1e10;

    const rules = {
      length: isLong,
      case: hasLower && hasUpper,
      number: hasNum,
      symbol: hasSym,
      common: !isCommon
    };
    checklist?.querySelectorAll("li").forEach(li => {
      const pass = Boolean(rules[li.dataset.rule]);
      li.classList.toggle("is-pass", pass);
      const i = li.querySelector("i");
      if (i) i.textContent = pass ? "✓" : "○";
    });

    let pct = Math.min(100, Math.round((bits / 85) * 100));
    let label = "Very Weak";
    let color = "#f43f5e";
    let tip = "⚠️ Too short or predictable! Try combining 3–4 random words with numbers and symbols.";

    if (bits >= 78 && !isCommon) {
      label = "Unbreakable";
      color = "#22d3ee";
      tip = "🌟 Awesome passphrase! Long, varied, and resistant to brute-force attacks.";
      window.futureTechUnlock?.("cyber");
    } else if (bits >= 58 && !isCommon) {
      label = "Strong";
      color = "#34d399";
      tip = "✅ Great job! Adding one more random word or symbol makes it even stronger.";
      window.futureTechUnlock?.("cyber");
    } else if (bits >= 40) {
      label = "Fair";
      color = "#fbbf24";
      tip = "💡 Getting better! Make it at least 12 characters and add a symbol like ! or -.";
    } else if (bits >= 26) {
      label = "Weak";
      color = "#fb923c";
      tip = "⚠️ A computer could guess this quickly. Avoid simple word + year combos.";
    }

    ratingEl.textContent = label;
    ratingEl.style.color = color;
    entropyEl.textContent = `${bits} bits of entropy`;
    meter.setAttribute("aria-valuenow", String(pct));
    meterBar.style.width = `${pct}%`;
    meterBar.style.backgroundColor = color;
    crackEl.textContent = formatCrackTime(seconds);
    if (tipEl) tipEl.textContent = tip;
  };

  input.addEventListener("input", () => evaluate(input.value));
  eyeBtn?.addEventListener("click", () => {
    const hiding = input.type === "text";
    input.type = hiding ? "password" : "text";
    eyeBtn.setAttribute("aria-pressed", String(hiding));
    eyeBtn.textContent = hiding ? "👁️ Show" : "👁️ Hide";
  });
  presets.forEach(btn => btn.addEventListener("click", () => {
    input.value = btn.dataset.pwDemo;
    evaluate(input.value);
    input.focus();
  }));
}

/* =========================================================
   AI VS. HUMAN CHALLENGE ("SPOT THE AI")
   ========================================================= */
function setupSpotAI() {
  const playWrap = document.querySelector("#spot-ai-play");
  const finishWrap = document.querySelector("#spot-ai-finish");
  const roundEl = document.querySelector("#spot-ai-round");
  const catEl = document.querySelector("#spot-ai-category");
  const scoreEl = document.querySelector("#spot-ai-score");
  const snippetEl = document.querySelector("#spot-ai-snippet");
  const feedbackEl = document.querySelector("#spot-ai-feedback");
  const nextBtn = document.querySelector("#spot-ai-next");
  const restartBtn = document.querySelector("#spot-ai-restart");
  const voteBtns = [...document.querySelectorAll(".spot-vote-btn")];
  if (!playWrap || !snippetEl || !voteBtns.length) return;

  const bank = [
    {
      category: "POEM",
      text: "“Neon threads weave through the quiet night,\nTurning silent data into glowing light.\nIn circuits deep, tomorrow softly wakes,\nGuided by the choices that humanity makes.”",
      author: "ai",
      clue: "AI loves neat rhyming couplets with classic buzzwords like 'neon threads', 'weave', and 'tapestry/glowing light'."
    },
    {
      category: "STORY",
      text: "“My pencil snapped right in the middle of the math test, so I borrowed a stubby orange crayon from my friend and wrote the neatest fractions of my life.”",
      author: "human",
      clue: "Specific, funny, lived-in classroom details (like solving math with an orange crayon) are a classic sign of human storytelling."
    },
    {
      category: "RIDDLE",
      text: "“I have cities, but no houses. I have mountains, but no trees. I have water, but no fish. What am I? (A map!)”",
      author: "human",
      clue: "This is a famous traditional riddle passed down by humans for generations long before modern AI existed."
    },
    {
      category: "TECH FACT",
      text: "“In the ever-evolving landscape of modern robotics, sensors play a pivotal role in seamlessly bridging the gap between digital algorithms and physical environments.”",
      author: "ai",
      clue: "Phrases like 'ever-evolving landscape', 'pivotal role', and 'seamlessly bridging the gap' are classic AI writing fingerprints!"
    },
    {
      category: "HAIKU",
      text: "“Rain taps the window,\nCode won't run—missed one semicolon,\nFound it. Victory!”",
      author: "human",
      clue: "Notice it breaks the strict 5-7-5 syllable count just to land a relatable programmer joke—humans happily bend rules for humor."
    },
    {
      category: "EXPLANATION",
      text: "“Quantum computing represents a transformative paradigm shift, leveraging superposition to unlock unprecedented possibilities across diverse industries.”",
      author: "ai",
      clue: "Polished, formal phrasing ('transformative paradigm shift', 'unprecedented possibilities') without a concrete example is a strong AI clue."
    }
  ];

  let deck = [];
  let idx = 0;
  let score = 0;
  let voted = false;

  const shuffle = arr => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const renderRound = () => {
    const item = deck[idx];
    voted = false;
    roundEl.textContent = `ROUND ${idx + 1} OF ${deck.length}`;
    catEl.textContent = item.category;
    scoreEl.textContent = `${score} / ${deck.length} CORRECT`;
    snippetEl.textContent = item.text;
    feedbackEl.textContent = "Cast your vote to reveal the author and the clues!";
    feedbackEl.className = "spot-ai-feedback";
    nextBtn.hidden = true;
    nextBtn.textContent = idx === deck.length - 1 ? "See final result →" : "Next round →";
    voteBtns.forEach(b => {
      b.disabled = false;
      b.classList.remove("is-correct", "is-wrong");
    });
  };

  const startNewGame = () => {
    deck = shuffle(bank).slice(0, 5);
    idx = 0;
    score = 0;
    finishWrap.hidden = true;
    playWrap.hidden = false;
    renderRound();
  };

  voteBtns.forEach(btn => btn.addEventListener("click", () => {
    if (voted) return;
    voted = true;
    const item = deck[idx];
    const isRight = btn.dataset.guess === item.author;
    if (isRight) score++;
    window.futureTechSfx?.(isRight ? "correct" : "wrong");
    voteBtns.forEach(b => {
      b.disabled = true;
      if (b.dataset.guess === item.author) b.classList.add("is-correct");
      else if (b === btn) b.classList.add("is-wrong");
    });
    scoreEl.textContent = `${score} / ${deck.length} CORRECT`;
    const who = item.author === "ai" ? "AI" : "a Human";
    feedbackEl.textContent = `${isRight ? "Spot on! " : "Good guess! "}This was written by ${who}. ${item.clue}`;
    feedbackEl.classList.add(isRight ? "is-right" : "is-wrong");
    nextBtn.hidden = false;
  }));

  nextBtn?.addEventListener("click", () => {
    if (idx < deck.length - 1) {
      idx++;
      renderRound();
    } else {
      playWrap.hidden = true;
      finishWrap.hidden = false;
      document.querySelector("#spot-ai-final-score").textContent = `${score} / ${deck.length}`;
      document.querySelector("#spot-ai-final-title").textContent = score >= 4 ? "Sharp AI Detective!" : "Great audience effort!";
      document.querySelector("#spot-ai-final-copy").textContent = `You spotted ${score} out of ${deck.length} correctly. Looking closely at phrasing, specific details, and sources helps us tell human and AI writing apart.`;
      window.futureTechUnlock?.("detective");
    }
  });

  restartBtn?.addEventListener("click", startNewGame);
  startNewGame();
}

/* =========================================================
   PRESENTER REMOTE, KEYBOARD SHORTCUTS & CONFETTI ENGINE
   ========================================================= */
function setupPresenterRemote() {
  const modal = document.querySelector("#presenter-modal");
  const openBtn = document.querySelector("#remote-toggle");
  const closeBtn = document.querySelector("#presenter-close");
  const fsBtn = document.querySelector("#remote-fullscreen");
  const tourBtn = document.querySelector("#remote-tour");
  const confettiBtn = document.querySelector("#remote-confetti");
  const thankYouConfettiBtn = document.querySelector("#thank-you-confetti-btn");
  const confettiCanvas = document.querySelector("#confetti-canvas");

  const jumpMap = {
    "1": "home",
    "2": "ai",
    "3": "jarvis",
    "4": "robot-studio",
    "5": "code-bot",
    "6": "cyber-lab",
    "7": "spot-ai",
    "8": "tech-quiz",
    "9": "passport",
    "0": "thank-you"
  };

  // Lightweight 60fps Confetti Burst (runs only 2.8 seconds then shuts down completely)
  let confettiAnim = 0;
  const fireConfetti = () => {
    if (!confettiCanvas) return;
    window.futureTechSfx?.("confetti");
    confettiCanvas.hidden = false;
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
    const ctx = confettiCanvas.getContext("2d");
    const colors = ["#22d3ee", "#a78bfa", "#f472b6", "#fbbf24", "#57e4bb", "#ffffff"];
    const pieces = Array.from({ length: 90 }, () => ({
      x: Math.random() * confettiCanvas.width,
      y: -20 - Math.random() * 140,
      w: 6 + Math.random() * 6,
      h: 8 + Math.random() * 6,
      vx: (Math.random() - 0.5) * 5,
      vy: 3.5 + Math.random() * 5.5,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.22,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));
    const start = performance.now();
    if (confettiAnim) cancelAnimationFrame(confettiAnim);
    const draw = now => {
      const elapsed = now - start;
      ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      const alpha = elapsed > 2000 ? Math.max(0, 1 - (elapsed - 2000) / 800) : 1;
      ctx.globalAlpha = alpha;
      for (const p of pieces) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.08;
        p.rot += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      if (elapsed < 2800) {
        confettiAnim = requestAnimationFrame(draw);
      } else {
        ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
        confettiCanvas.hidden = true;
        confettiAnim = 0;
      }
    };
    confettiAnim = requestAnimationFrame(draw);
  };
  window.futureTechConfetti = fireConfetti;

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  openBtn?.addEventListener("click", () => { if (modal && !modal.open) modal.showModal(); });
  closeBtn?.addEventListener("click", () => modal?.close());
  modal?.addEventListener("click", e => { if (e.target === modal) modal.close(); });
  fsBtn?.addEventListener("click", () => { toggleFullscreen(); modal?.close(); });
  tourBtn?.addEventListener("click", () => { modal?.close(); document.querySelector("#friday-tour-start")?.click(); });
  confettiBtn?.addEventListener("click", () => { modal?.close(); fireConfetti(); });
  thankYouConfettiBtn?.addEventListener("click", fireConfetti);

  modal?.querySelectorAll("[data-jump]").forEach(btn => btn.addEventListener("click", () => {
    const target = document.getElementById(btn.dataset.jump);
    modal.close();
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  }));

  document.addEventListener("keydown", event => {
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || document.activeElement?.isContentEditable) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    if (jumpMap[event.key]) {
      const target = document.getElementById(jumpMap[event.key]);
      if (target) {
        event.preventDefault();
        if (modal?.open) modal.close();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      return;
    }

    const key = event.key.toLowerCase();
    if (key === "f") {
      event.preventDefault();
      toggleFullscreen();
    } else if (key === "c") {
      event.preventDefault();
      fireConfetti();
    } else if (key === "m") {
      event.preventDefault();
      document.querySelector("#sfx-toggle")?.click();
    } else if (event.key === "?") {
      event.preventDefault();
      if (modal?.open) modal.close();
      else modal?.showModal();
    } else if (event.code === "Space") {
      const tourControls = document.querySelector("#friday-tour-controls");
      if (tourControls && !tourControls.hidden) {
        event.preventDefault();
        document.querySelector("#friday-tour-next")?.click();
      } else if (event.shiftKey) {
        event.preventDefault();
        document.querySelector("#friday-tour-start")?.click();
      }
    }
  });
}


/* =========================================================
   V7: SELENE EARTHRISE SCROLL-DRIVEN FRONT PAGE STAGE
   ========================================================= */
function setupEarthriseStage(reducedMotion) {
  const stage = document.querySelector("#earthrise");
  const sky = document.querySelector("#er-sky");
  const earth = document.querySelector("#er-earth");
  const moonscape = document.querySelector("#er-moonscape");
  const foreground = document.querySelector("#er-foreground");
  const titleWrap = document.querySelector("#er-title");
  const veil = document.querySelector("#er-veil");
  const canvas = document.querySelector("#er-dust-canvas");
  const hud = document.querySelector("#er-hud");
  const clockEl = document.querySelector("#er-clock");
  const elevEl = document.querySelector("#er-elev");
  const launchEyeBtn = document.querySelector("#er-launch-eye");
  if (!stage || !canvas) return;

  launchEyeBtn?.addEventListener("click", () => {
    const eyePanel = document.querySelector("#eye-control-panel");
    if (eyePanel?.hidden) document.querySelector("#eye-control-fab")?.click();
  });

  const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const range = (v, a, b) => clamp((v - a) / (b - a));
  const easeOutCubic = t => 1 - Math.pow(1 - t, 3);

  const ctx = canvas.getContext("2d");
  let seed = 17;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const motes = Array.from({ length: 120 }, () => ({
    x: rand(), y: rand(), r: 0.5 + rand() * 1.6, s: 0.35 + rand(), a: 0.22 + rand() * 0.6
  }));

  const syncSize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
  };
  syncSize();
  window.addEventListener("resize", syncSize, { passive: true });

  let lastTime = 0;
  let lastP = -1;

  const tick = time => {
    const dt = lastTime ? Math.min(0.1, (time - lastTime) / 1000) : 1 / 60;
    lastTime = time;

    const rect = stage.getBoundingClientRect();
    const vh = window.innerHeight || 1;
    if (rect.bottom > 0 && rect.top < vh) {
      const span = Math.max(1, rect.height - vh);
      const p = clamp(-rect.top / span);

      // Animate cosmic dust while veil is visible
      const veilAlpha = 1 - range(p, 0, 0.24);
      if (veilAlpha > 0.005 && ctx) {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        const dpr = canvas.width / Math.max(1, w);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = "#dfe6f2";
        for (const m of motes) {
          if (!reducedMotion) {
            m.x += 0.006 * m.s * dt;
            m.y -= 0.004 * m.s * dt;
            if (m.x > 1) m.x -= 1;
            if (m.y < 0) m.y += 1;
          }
          ctx.globalAlpha = m.a * veilAlpha;
          ctx.beginPath();
          ctx.arc(m.x * w, (m.y - p * 0.5) * h, m.r * (1 + p * 3), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      } else if (ctx && lastP <= 0.25) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }

      if (Math.abs(p - lastP) > 0.0001 || lastP === -1) {
        lastP = p;
        const rise = easeOutCubic(range(p, 0.06, 0.58));
        const exit = range(p, 0.78, 1);

        if (veil) {
          veil.style.opacity = String(veilAlpha);
          veil.style.transform = `translate3d(0, ${-range(p, 0, 0.24) * 20}vh, 0) scale(${1 + range(p, 0, 0.24) * 0.18})`;
        }
        canvas.style.opacity = String(veilAlpha);

        if (sky) sky.style.transform = `translate3d(0, ${lerp(0, -5, p)}vh, 0) scale(${lerp(1.1, 1, rise)})`;
        if (earth) earth.style.transform = `translate3d(0, ${lerp(36, 0, rise) - exit * 14}vh, 0) scale(${lerp(0.86, 1.04, rise)})`;
        if (moonscape) moonscape.style.transform = `translate3d(0, ${lerp(12, 0, rise) - exit * 20}vh, 0)`;
        if (foreground) foreground.style.transform = `translate3d(0, ${lerp(24, 0, rise) - exit * 34}vh, 0)`;

        if (titleWrap) {
          const tIn = easeOutCubic(range(p, 0.1, 0.32));
          const tOut = range(p, 0.76, 0.96);
          titleWrap.style.opacity = String(tIn * (1 - tOut));
          titleWrap.style.transform = `translate3d(0, ${lerp(18, -4, tIn) - exit * 12}vh, 0)`;
        }

        if (hud) hud.style.opacity = String(range(p, 0.03, 0.14) * (1 - exit));
        if (clockEl) {
          const secs = p * 5400;
          clockEl.textContent = `T+ ${String(Math.floor(secs / 3600)).padStart(2, "0")}:${String(Math.floor((secs % 3600) / 60)).padStart(2, "0")}:${String(Math.floor(secs % 60)).padStart(2, "0")}`;
        }
        if (elevEl) elevEl.textContent = `${(rise * 12.4).toFixed(1)}°`;
      }
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* =========================================================
   V7: FULL EYE CONTROL (WEBCAM IRIS TRACKING + DEMO GAZE)
   ========================================================= */
function setupEyeControls() {
  const fab = document.querySelector("#eye-control-fab");
  const fabLabel = document.querySelector("#eye-fab-label");
  const panel = document.querySelector("#eye-control-panel");
  const closeBtn = document.querySelector("#eye-panel-close");
  const startBtn = document.querySelector("#eye-start-btn");
  const simBtn = document.querySelector("#eye-sim-btn");
  const stopBtn = document.querySelector("#eye-stop-btn");
  const video = document.querySelector("#eye-control-video");
  const liveBadge = document.querySelector("#eye-live-badge");
  const liveReadout = document.querySelector("#eye-live-readout");
  const statusEl = document.querySelector("#eye-status");
  const cursor = document.querySelector("#eye-gaze-cursor");
  const dwellRing = document.querySelector("#eye-dwell-ring");
  if (!fab || !panel || !startBtn || !cursor || !dwellRing) return;

  const CIRCUMFERENCE = 125.66;
  const DWELL_MS = 1100;

  let mode = "off"; // "off" | "camera" | "sim"
  let stream = null;
  let faceLandmarker = null;
  let rafId = 0;
  let session = 0;

  let targetX = innerWidth * 0.5;
  let targetY = innerHeight * 0.5;
  let smoothX = targetX;
  let smoothY = targetY;

  let dwellTarget = null;
  let dwellStart = 0;
  let lastClickTime = 0;
  let lastBlinkTime = 0;
  let wasBlinking = false;

  const setPanelOpen = open => {
    panel.hidden = !open;
    fab.setAttribute("aria-expanded", String(open));
  };

  const resetDwell = () => {
    dwellTarget = null;
    dwellStart = 0;
    dwellRing.style.strokeDashoffset = String(CIRCUMFERENCE);
  };

  const stopEyeControl = msg => {
    session++;
    mode = "off";
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    stream?.getTracks().forEach(t => t.stop());
    stream = null;
    if (faceLandmarker) {
      try { faceLandmarker.close(); } catch { /* ignore */ }
      faceLandmarker = null;
    }
    video.srcObject = null;
    video.hidden = true;
    cursor.hidden = true;
    if (liveBadge) liveBadge.hidden = true;
    fab.classList.remove("is-active");
    fab.setAttribute("aria-pressed", "false");
    if (fabLabel) fabLabel.textContent = "Eye Control";
    startBtn.hidden = false;
    startBtn.disabled = false;
    simBtn?.setAttribute("aria-pressed", "false");
    stopBtn.hidden = true;
    resetDwell();
    if (statusEl) statusEl.textContent = msg || "Eye tracking is off. Use your webcam or try Demo Gaze Mode!";
  };

  const triggerGazeClick = (el, reason) => {
    if (!el || el.disabled) return;
    el.focus?.({ preventScroll: true });
    el.click();
    lastClickTime = performance.now();
    window.futureTechSfx?.("click");
    const name = el.getAttribute("aria-label") || el.textContent.trim().slice(0, 32) || "element";
    if (liveReadout) liveReadout.textContent = `${reason}: ${name}`;
    resetDwell();
  };

  const runGazeLoop = (currentSession, onFrameExtra) => {
    let lastHit = 0;
    let hovered = null;

    const loop = () => {
      if (mode === "off" || currentSession !== session) return;
      const now = performance.now();
      onFrameExtra?.(now);

      smoothX += (targetX - smoothX) * 0.22;
      smoothY += (targetY - smoothY) * 0.22;
      cursor.style.setProperty("--ex", `${smoothX.toFixed(1)}px`);
      cursor.style.setProperty("--ey", `${smoothY.toFixed(1)}px`);
      window.futureTechAirDraw?.(smoothX, smoothY, true, true);
      window.futureTechRoverSteer?.(smoothX, smoothY, "EYE CONTROL");

      // Gaze Edge Scrolling (top 14% scrolls up, bottom 14% scrolls down)
      if (smoothY < innerHeight * 0.14) {
        window.scrollBy({ top: -9, behavior: "instant" });
      } else if (smoothY > innerHeight * 0.86) {
        window.scrollBy({ top: 9, behavior: "instant" });
      }

      // Hit-test & Dwell-to-Click
      if (now - lastHit > 70) {
        lastHit = now;
        const el = document.elementFromPoint(smoothX, smoothY)?.closest("button, a, input, select, summary, [role='button']") || null;
        if (el !== hovered) {
          hovered = el;
          if (hovered && !hovered.disabled) {
            dwellTarget = hovered;
            dwellStart = now;
          } else {
            resetDwell();
          }
        }
      }

      if (dwellTarget && now - lastClickTime > 700) {
        const elapsed = now - dwellStart;
        const pct = Math.min(1, elapsed / DWELL_MS);
        dwellRing.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - pct));
        if (pct >= 1) {
          triggerGazeClick(dwellTarget, "🎯 Dwell clicked");
        }
      }

      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
  };

  // Demo Gaze Mode (Mouse-simulated gaze reticle + dwell-to-click + edge scroll)
  const onSimMove = e => {
    if (mode !== "sim") return;
    targetX = e.clientX;
    targetY = e.clientY;
  };
  window.addEventListener("pointermove", onSimMove, { passive: true });

  simBtn?.addEventListener("click", () => {
    if (mode === "sim") {
      stopEyeControl("Demo Gaze Mode stopped.");
      return;
    }
    stopEyeControl();
    const currentSession = ++session;
    mode = "sim";
    cursor.hidden = false;
    if (liveBadge) liveBadge.hidden = false;
    if (liveReadout) liveReadout.textContent = "✨ Demo Gaze Active — hover 1.1s to dwell-click";
    fab.classList.add("is-active");
    fab.setAttribute("aria-pressed", "true");
    if (fabLabel) fabLabel.textContent = "Eyes On (Demo)";
    simBtn.setAttribute("aria-pressed", "true");
    stopBtn.hidden = false;
    statusEl.textContent = "Demo Gaze Mode active! Aim at any button for 1.1s to auto-click, or look at top/bottom edges to scroll.";
    window.futureTechUnlock?.("eye");
    runGazeLoop(currentSession);
  });

  // Real Webcam Iris Tracking via MediaPipe FaceLandmarker
  startBtn.addEventListener("click", async () => {
    stopEyeControl();
    const currentSession = ++session;
    startBtn.disabled = true;
    statusEl.textContent = "Requesting camera permission for iris tracking…";
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("secure-context");
      const camera = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: "user", width: { ideal: 320 }, height: { ideal: 240 }, frameRate: { ideal: 24 } }
      });
      if (currentSession !== session) { camera.getTracks().forEach(t => t.stop()); return; }
      stream = camera;
      video.srcObject = stream;
      video.hidden = false;
      await video.play();
      stopBtn.hidden = false;
      statusEl.textContent = "Loading real-time iris tracker…";

      const { FilesetResolver, FaceLandmarker } = await import("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/vision_bundle.mjs");
      const vision = await FilesetResolver.forVisionTasks("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm");
      faceLandmarker = await FaceLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
          delegate: "GPU"
        },
        outputFaceBlendshapes: true,
        runningMode: "VIDEO",
        numFaces: 1
      });
      if (currentSession !== session) { faceLandmarker.close(); faceLandmarker = null; return; }

      mode = "camera";
      cursor.hidden = false;
      if (liveBadge) liveBadge.hidden = false;
      if (liveReadout) liveReadout.textContent = "👁️ Iris locked — look to aim, dwell or double-blink to click";
      fab.classList.add("is-active");
      fab.setAttribute("aria-pressed", "true");
      if (fabLabel) fabLabel.textContent = "Eyes On";
      startBtn.hidden = true;
      statusEl.textContent = "Eye Control active! Look to move the reticle, hold 1.1s or double-blink to click.";
      window.futureTechUnlock?.("eye");

      let lastVidTime = -1;
      let lastInf = 0;
      let lastTs = 0;

      runGazeLoop(currentSession, now => {
        if (video.readyState >= 2 && video.currentTime !== lastVidTime && now - lastInf > 45) {
          lastVidTime = video.currentTime;
          lastInf = now;
          lastTs = Math.max(lastTs + 1, Math.round(now));
          try {
            const res = faceLandmarker.detectForVideo(video, lastTs);
            const lm = res.faceLandmarks?.[0];
            if (lm && lm.length > 473) {
              // Average left (468) and right (473) iris centers + subtle head-pose amplification
              const irisX = (lm[468].x + lm[473].x) * 0.5;
              const irisY = (lm[468].y + lm[473].y) * 0.5;
              const normX = Math.max(0, Math.min(1, ((1 - irisX) - 0.25) / 0.5));
              const normY = Math.max(0, Math.min(1, (irisY - 0.25) / 0.5));
              targetX = normX * innerWidth;
              targetY = normY * innerHeight;
            }
            const shapes = res.faceBlendshapes?.[0]?.categories || [];
            const blinkL = shapes.find(c => c.categoryName === "eyeBlinkLeft")?.score || 0;
            const blinkR = shapes.find(c => c.categoryName === "eyeBlinkRight")?.score || 0;
            const isBlinking = blinkL > 0.52 && blinkR > 0.52;
            cursor.classList.toggle("is-blink", isBlinking);
            if (isBlinking && !wasBlinking) {
              if (now - lastBlinkTime < 550 && dwellTarget) {
                triggerGazeClick(dwellTarget, "😉 Double-blink clicked");
                lastBlinkTime = 0;
              } else {
                lastBlinkTime = now;
              }
            }
            wasBlinking = isBlinking;
          } catch { /* ignore transient frame error */ }
        }
      });
    } catch {
      stopEyeControl("Camera unavailable or blocked — try Demo Gaze Mode instead!");
    }
  });

  fab.addEventListener("click", () => setPanelOpen(panel.hidden));
  closeBtn?.addEventListener("click", () => setPanelOpen(false));
  stopBtn?.addEventListener("click", () => stopEyeControl());
}

/* =========================================================
   V7: REAL-TIME NEURAL FEEDBACK & ADAPTIVE ANTICIPATION ENGINE
   ========================================================= */
function setupNeuralEngine(reducedMotion) {
  const waveCanvas = document.querySelector("#neural-wave-canvas");
  const focusEl = document.querySelector("#neural-focus-state");
  const engageEl = document.querySelector("#neural-engagement");
  const insightEl = document.querySelector("#neural-insight-text");
  const consoleJump = document.querySelector("#neural-console-jump");
  const pillAction = document.querySelector("#neural-pill-action");
  const prefBtns = [...document.querySelectorAll(".neural-pref-btn")];

  // Adaptive Preference Mode (saved to localStorage)
  const applyNeuralMode = mode => {
    document.body.dataset.neuralMode = mode;
    prefBtns.forEach(b => {
      const active = b.dataset.neuralMode === mode;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-pressed", String(active));
    });
    if (insightEl) {
      insightEl.textContent =
        mode === "hyper"
          ? "Hyper-Animated mode active: kinetic floating cards, vivid orbital telemetry, and full motion."
          : mode === "focus"
            ? "Deep Focus mode active: calming ambient layers so you can read and build with zero distractions."
            : "Observing your exploration rhythm to adapt animations, contrast, and next-step shortcuts in real time.";
    }
    try { localStorage.setItem("future-tech-neural-mode", mode); } catch { /* ignore */ }
  };

  prefBtns.forEach(btn => btn.addEventListener("click", () => applyNeuralMode(btn.dataset.neuralMode)));
  try {
    applyNeuralMode(localStorage.getItem("future-tech-neural-mode") || "balanced");
  } catch {
    applyNeuralMode("balanced");
  }

  // Anticipatory Navigation Map
  const nextMap = [
    { id: "earthrise", nextId: "neural-tech", label: "Explore Neural Tech →", state: "LAUNCHING" },
    { id: "home", nextId: "neural-tech", label: "Explore Neural Tech →", state: "EXPLORING" },
    { id: "neural-tech", nextId: "ai", label: "Dive into AI →", state: "DEEP READING" },
    { id: "ai", nextId: "jarvis", label: "Ask JARVIS →", state: "CURIOUS" },
    { id: "jarvis", nextId: "robot-studio", label: "Spin 3D Robots →", state: "INTERACTING" },
    { id: "robot-studio", nextId: "code-bot", label: "Play Code-a-Bot →", state: "BUILDING" },
    { id: "code-bot", nextId: "cyber-lab", label: "Test Passwords →", state: "CODING" },
    { id: "cyber-lab", nextId: "spot-ai", label: "Play Spot the AI →", state: "ANALYZING" },
    { id: "spot-ai", nextId: "tech-quiz", label: "Take Tech Quiz →", state: "DETECTING" },
    { id: "tech-quiz", nextId: "passport", label: "View Passport →", state: "CHALLENGED" },
    { id: "passport", nextId: "idea-lab", label: "Build an Idea →", state: "ACHIEVING" },
    { id: "idea-lab", nextId: "thank-you", label: "Finish Presentation →", state: "INVENTING" }
  ];

  let currentNext = nextMap[0];
  let scrollEnergy = 0.25;
  let lastScrollY = window.scrollY;

  const jumpToAnticipated = () => {
    const el = document.getElementById(currentNext.nextId);
    el?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
  };
  consoleJump?.addEventListener("click", jumpToAnticipated);
  pillAction?.addEventListener("click", jumpToAnticipated);

  window.addEventListener("scroll", () => {
    const delta = Math.abs(window.scrollY - lastScrollY);
    lastScrollY = window.scrollY;
    scrollEnergy = Math.min(1, scrollEnergy + delta * 0.0025);

    const active = nextMap.filter(item => {
      const el = document.getElementById(item.id);
      return el && el.getBoundingClientRect().top < innerHeight * 0.45;
    }).at(-1) || nextMap[0];

    if (active !== currentNext) {
      currentNext = active;
      if (focusEl) focusEl.textContent = active.state;
      if (consoleJump) consoleJump.textContent = active.label;
      if (pillAction) pillAction.textContent = active.label;
    }
  }, { passive: true });

  // Live Animated Neural Sync Waveform Canvas
  if (waveCanvas && !reducedMotion) {
    const ctx = waveCanvas.getContext("2d");
    let phase = 0;
    const drawWave = () => {
      if (!document.hidden) {
        scrollEnergy = Math.max(0.18, scrollEnergy * 0.96);
        phase += 0.045 + scrollEnergy * 0.06;
        const w = waveCanvas.width;
        const h = waveCanvas.height;
        ctx.clearRect(0, 0, w, h);

        // Two layered EEG-style sine waves
        const drawLine = (color, amp, freq, offset) => {
          ctx.beginPath();
          ctx.strokeStyle = color;
          ctx.lineWidth = 2;
          for (let x = 0; x <= w; x += 4) {
            const y = h / 2 + Math.sin(x * freq + phase + offset) * amp * (0.6 + scrollEnergy * 0.8)
              + Math.cos(x * freq * 1.9 - phase * 0.7) * (amp * 0.35);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        };
        drawLine("rgba(111, 182, 255, 0.85)", 16, 0.032, 0);
        drawLine("rgba(90, 240, 210, 0.65)", 11, 0.048, 1.8);

        if (engageEl) {
          const pct = Math.round(88 + scrollEnergy * 11);
          engageEl.textContent = `${pct}%`;
        }
      }
      requestAnimationFrame(drawWave);
    };
    requestAnimationFrame(drawWave);
  }
}


/* =========================================================
   V8: 3D WARP STARFIELD, PLASMA AURA & QUANTUM FX DECK
   ========================================================= */
function setupQuantumFX(reducedMotion) {
  const warpCanvas = document.querySelector("#warp-canvas");
  const aura = document.querySelector("#cyber-aura");
  const qWarp = document.querySelector("#q-warp");
  const erWarpBtn = document.querySelector("#er-warp-btn");
  const qHolo = document.querySelector("#q-holo");
  const qZeroG = document.querySelector("#q-zerog");
  const qOverdrive = document.querySelector("#q-overdrive");
  const statusPill = document.querySelector("#quantum-status-pill");
  const biosyncEl = document.querySelector("#er-biosync");

  let warpActive = false;
  let scrollBoost = 0;
  let lastY = window.scrollY;

  const updateStatusPill = () => {
    if (!statusPill) return;
    const flags = [];
    if (warpActive) flags.push("WARP");
    if (document.body.classList.contains("is-zerog")) flags.push("ZERO-G");
    if (document.body.classList.contains("is-overdrive")) flags.push("OVERDRIVE");
    statusPill.textContent = flags.length ? `${flags.join(" + ")} · ACTIVE` : "NOMINAL · 60 HZ";
  };

  const toggleWarp = () => {
    warpActive = !warpActive;
    qWarp?.classList.toggle("is-on", warpActive);
    qWarp?.setAttribute("aria-pressed", String(warpActive));
    if (erWarpBtn) erWarpBtn.textContent = warpActive ? "🚀 Disengage Warp" : "🚀 Engage Warp";
    window.futureTechSfx?.(warpActive ? "warp" : "neural");
    updateStatusPill();
  };

  qWarp?.addEventListener("click", toggleWarp);
  erWarpBtn?.addEventListener("click", toggleWarp);

  qHolo?.addEventListener("click", () => {
    const next = document.body.dataset.holo === "off" ? "on" : "off";
    document.body.dataset.holo = next;
    qHolo.classList.toggle("is-on", next === "on");
    qHolo.setAttribute("aria-pressed", String(next === "on"));
    window.futureTechSfx?.("holo");
    updateStatusPill();
  });

  qZeroG?.addEventListener("click", () => {
    const on = document.body.classList.toggle("is-zerog");
    qZeroG.classList.toggle("is-on", on);
    qZeroG.setAttribute("aria-pressed", String(on));
    window.futureTechSfx?.("neural");
    updateStatusPill();
  });

  qOverdrive?.addEventListener("click", () => {
    const on = document.body.classList.toggle("is-overdrive");
    qOverdrive.classList.toggle("is-on", on);
    qOverdrive.setAttribute("aria-pressed", String(on));
    window.futureTechSfx?.(on ? "holo" : "click");
    updateStatusPill();
  });

  // Live subtle biosync fluctuation on the Earthrise telemetry bar
  if (biosyncEl) {
    window.setInterval(() => {
      const val = (98.4 + Math.random() * 1.4).toFixed(1);
      biosyncEl.textContent = `${val}%`;
    }, 2400);
  }

  // Smooth plasma cursor aura on desktop
  if (aura && !reducedMotion && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    let ax = -400, ay = -400, tx = -400, ty = -400;
    window.addEventListener("pointermove", e => {
      tx = e.clientX;
      ty = e.clientY;
      aura.classList.add("is-active");
    }, { passive: true });
    document.addEventListener("pointerleave", () => aura.classList.remove("is-active"));
    const moveAura = () => {
      if (!document.hidden) {
        ax += (tx - ax) * 0.14;
        ay += (ty - ay) * 0.14;
        aura.style.transform = `translate3d(${ax.toFixed(1)}px, ${ay.toFixed(1)}px, 0) translate(-50%, -50%)`;
      }
      requestAnimationFrame(moveAura);
    };
    requestAnimationFrame(moveAura);
  }

  // 3D Warp-Speed Starfield Canvas
  if (!warpCanvas || reducedMotion) return;
  const ctx = warpCanvas.getContext("2d");
  if (!ctx) return;

  let w = 0, h = 0;
  const resize = () => {
    w = warpCanvas.width = window.innerWidth;
    h = warpCanvas.height = window.innerHeight;
  };
  resize();
  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener("scroll", () => {
    const dy = Math.abs(window.scrollY - lastY);
    lastY = window.scrollY;
    scrollBoost = Math.min(26, scrollBoost + dy * 0.08);
  }, { passive: true });

  const STAR_COUNT = 135;
  const stars = Array.from({ length: STAR_COUNT }, () => ({
    x: (Math.random() - 0.5) * 1800,
    y: (Math.random() - 0.5) * 1200,
    z: Math.random() * 1400 + 100,
    hue: Math.random() > 0.72 ? "#9b6dff" : Math.random() > 0.85 ? "#ff4fd8" : "#38f2ff"
  }));

  const drawStars = () => {
    if (!document.hidden && !document.body.classList.contains("hand-tracking-active")) {
      scrollBoost *= 0.92;
      const speed = (warpActive ? 34 : 2.6) + scrollBoost;
      ctx.clearRect(0, 0, w, h);
      const cx = w * 0.5;
      const cy = h * 0.5;

      for (const s of stars) {
        const prevZ = s.z;
        s.z -= speed;
        if (s.z <= 12) {
          s.x = (Math.random() - 0.5) * 1800;
          s.y = (Math.random() - 0.5) * 1200;
          s.z = 1400;
          continue;
        }
        const k = 320 / s.z;
        const px = cx + s.x * k;
        const py = cy + s.y * k;
        if (px < -40 || px > w + 40 || py < -40 || py > h + 40) continue;

        const alpha = Math.min(0.92, (1 - s.z / 1450) * 1.15);
        if (speed > 8) {
          const pk = 320 / prevZ;
          const ox = cx + s.x * pk;
          const oy = cy + s.y * pk;
          ctx.strokeStyle = s.hue;
          ctx.globalAlpha = alpha * 0.85;
          ctx.lineWidth = Math.max(1, (1 - s.z / 1450) * 2.4);
          ctx.beginPath();
          ctx.moveTo(ox, oy);
          ctx.lineTo(px, py);
          ctx.stroke();
        } else {
          const r = Math.max(0.7, (1 - s.z / 1450) * 2.1);
          ctx.fillStyle = s.hue;
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.arc(px, py, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }
    requestAnimationFrame(drawStars);
  };
  requestAnimationFrame(drawStars);
}


/* =========================================================
   V9: SELENE EARTH -> MOON SCROLL-INKED TRAJECTORY
   ========================================================= */
function setupTrajectory(reducedMotion) {
  const root = document.querySelector("#trajectory");
  const kmEl = document.querySelector("#traj-km");
  const capsule = document.querySelector("#traj-capsule");
  const metaEl = document.querySelector("#traj-leg-meta");
  const titleEl = document.querySelector("#traj-leg-title");
  const bodyEl = document.querySelector("#traj-leg-body");
  const bars = [...document.querySelectorAll("#traj-bars span")];
  const legs = [0, 1, 2, 3].map(i => document.querySelector(`#traj-leg-${i}`)).filter(Boolean);
  if (!root || legs.length !== 4 || !capsule) return;

  const legCopy = [
    { day: "DAY 0", title: "Parking Orbit", body: "Two laps of the Earth while the crew, quantum navigation, and spacecraft systems are verified." },
    { day: "DAY 0", title: "Trans-Lunar Injection", body: "A six-minute plasma burn sends the craft across 384,400 km of deep space toward the Moon." },
    { day: "DAY 3", title: "Lunar Orbit Insertion", body: "The engine fires on the far side of the Moon, out of Earth contact. Then: orbital capture." },
    { day: "DAY 4", title: "Descent to Tranquillity", body: "Twelve autonomous minutes from lunar orbit to the regolith dust of Mare Tranquillitatis." }
  ];

  const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
  const range = (v, a, b) => clamp((v - a) / (b - a));
  const easeOutCubic = t => 1 - Math.pow(1 - t, 3);
  const DISTANCE = 384400;

  let lastP = -1;
  let activeLeg = -1;

  const render = () => {
    const rect = root.getBoundingClientRect();
    const vh = window.innerHeight || 1;
    if (rect.bottom > 0 && rect.top < vh) {
      const span = Math.max(1, rect.height - vh);
      const p = reducedMotion ? 1 : clamp(-rect.top / span);
      if (Math.abs(p - lastP) > 0.0001 || lastP === -1) {
        lastP = p;
        const u = range(p, 0.06, 0.92) * legs.length;
        const s = clamp(Math.floor(u), 0, legs.length - 1);

        legs.forEach((path, i) => {
          const k = easeOutCubic(clamp(u - i));
          path.style.strokeDashoffset = String(1 - k);
          if (i === s) {
            const pt = path.getPointAtLength(path.getTotalLength() * k);
            capsule.setAttribute("transform", `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
          }
        });

        const coast = easeOutCubic(clamp(u - 1));
        if (kmEl) kmEl.textContent = Math.round(coast * DISTANCE).toLocaleString("en-US");

        if (s !== activeLeg) {
          activeLeg = s;
          const info = legCopy[s];
          if (metaEl) metaEl.textContent = `${info.day} · LEG ${s + 1} / ${legs.length}`;
          if (titleEl) titleEl.textContent = info.title;
          if (bodyEl) bodyEl.textContent = info.body;
          bars.forEach((b, idx) => b.classList.toggle("is-lit", idx <= s));
        }
      }
    }
    requestAnimationFrame(render);
  };
  requestAnimationFrame(render);
}

/* =========================================================
   V9: QUANTUM COMMAND PALETTE (CTRL + K)
   ========================================================= */
function setupCommandPalette() {
  const dialog = document.querySelector("#cmd-palette-dialog");
  const toggleBtn = document.querySelector("#cmd-palette-toggle");
  const closeBtn = document.querySelector("#cmd-close");
  const input = document.querySelector("#cmd-input");
  const listEl = document.querySelector("#cmd-list");
  if (!dialog || !input || !listEl) return;

  const jump = id => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  const commands = [
    { cmd: "/warp", desc: "Toggle 3D Warp-Speed Starfield", tag: "FX", run: () => document.querySelector("#q-warp")?.click() },
    { cmd: "/zerog", desc: "Toggle Zero-G Levitating Cards", tag: "FX", run: () => document.querySelector("#q-zerog")?.click() },
    { cmd: "/overdrive", desc: "Toggle Quantum Plasma Overdrive", tag: "FX", run: () => document.querySelector("#q-overdrive")?.click() },
    { cmd: "/holo", desc: "Toggle HUD Holo Scanlines", tag: "FX", run: () => document.querySelector("#q-holo")?.click() },
    { cmd: "/confetti", desc: "Launch Celebration Confetti Burst", tag: "FUN", run: () => window.futureTechConfetti?.() },
    { cmd: "/eye", desc: "Open Eye Control Panel", tag: "INPUT", run: () => { if (document.querySelector("#eye-control-panel")?.hidden) document.querySelector("#eye-control-fab")?.click(); } },
    { cmd: "/demo-eye", desc: "Toggle Demo Gaze Reticle Mode", tag: "INPUT", run: () => document.querySelector("#eye-sim-btn")?.click() },
    { cmd: "/hand", desc: "Open Camera Hand Controls", tag: "INPUT", run: () => { if (document.querySelector("#hand-control-panel")?.hidden) document.querySelector("#hand-control-toggle")?.click(); } },
    { cmd: "/voice", desc: "Open Full Voice Control Panel", tag: "INPUT", run: () => { if (document.querySelector("#voice-control-panel")?.hidden) document.querySelector("#voice-control-fab")?.click(); } },
    { cmd: "/trajectory", desc: "Jump to Earth → Moon 384,400 km Path", tag: "NAV", run: () => jump("trajectory") },
    { cmd: "/qubit", desc: "Jump to Quantum Qubit Simulator", tag: "LAB", run: () => jump("qubit-lab") },
    { cmd: "/draw", desc: "Jump to Air-Draw Hologram Studio", tag: "LAB", run: () => jump("holo-draw") },
    { cmd: "/face", desc: "Jump to Live Face-Expression Reactor", tag: "LAB", run: () => jump("face-reactor") },
    { cmd: "/reel", desc: "Jump to Sideways Mission Log Reel", tag: "SELENE", run: () => jump("mission-reel") },
    { cmd: "/boarding", desc: "Generate Holographic Lunar Boarding Pass", tag: "SELENE", run: () => jump("lunar-boarding") },
    { cmd: "/train-ai", desc: "Jump to Train-an-AI Neural Network Lab", tag: "AI", run: () => jump("ai-trainer") },
    { cmd: "/rover", desc: "Play Lunar Rover Crater Run (Hand/Eye/Key)", tag: "GAME", run: () => jump("rover-game") },
    { cmd: "/cipher", desc: "Jump to Binary & Quantum Cipher Lab", tag: "LAB", run: () => jump("cipher-lab") },
    { cmd: "/laser", desc: "Jump to Deep-Space Laser Comms Simulator", tag: "SPACE", run: () => jump("laser-comms") },
    { cmd: "/grid", desc: "Jump to Smart-City Clean Energy Grid", tag: "CITY", run: () => jump("energy-grid") },
    { cmd: "/orb", desc: "Toggle Mic-Reactive Neural Audio Orb", tag: "STAGE", run: () => document.querySelector("#audio-orb-fab")?.click() },
    { cmd: "/base", desc: "Inspect 3D Base Tranquillity Diorama", tag: "3D", run: () => jump("base-diorama") },
    { cmd: "/dust", desc: "Fire Electrodynamic Moon-Dust Shield", tag: "LUNAR", run: () => { jump("dust-shield"); document.querySelector("#dust-pulse-btn")?.click(); } },
    { cmd: "/agent", desc: "Run Agentic AI Multi-Step Planner", tag: "AI", run: () => { jump("agentic-ai"); document.querySelector("#agentic-run-btn")?.click(); } },
    { cmd: "/swarm", desc: "Open Physical AI Drone Swarm Arena", tag: "AI", run: () => jump("drone-swarm") },
    { cmd: "/beam", desc: "Open Orbital AI & Power-Beaming Lab", tag: "SPACE", run: () => jump("power-beaming") },
    { cmd: "/poll", desc: "Jump to Live Audience Poll & Hall of Fame", tag: "STAGE", run: () => jump("live-stage") },
    { cmd: "/cards", desc: "Jump to 3D Scroll Card Stack & Flip Deck", tag: "3D", run: () => jump("holo-cards-3d") },
    { cmd: "/3dscroll", desc: "Toggle 3D Perspective Scroll Animations", tag: "FX", run: () => document.querySelector("#q-3dscroll")?.click() },
    { cmd: "/flip", desc: "Flip Active 3D Hologram Card 180°", tag: "3D", run: () => { jump("holo-cards-3d"); document.querySelector(".stack-card-3d.is-active")?.click(); } },
    { cmd: "/arcade", desc: "Open 5-Game Mini-Games Arcade Hub", tag: "GAME", run: () => jump("mini-arcade") },
    { cmd: "/firewall", desc: "Play Cyber Firewall Defense", tag: "GAME", run: () => { jump("mini-arcade"); document.querySelector("#tab-firewall")?.click(); } },
    { cmd: "/memory", desc: "Play Quantum 3D Memory Match", tag: "GAME", run: () => { jump("mini-arcade"); document.querySelector("#tab-memory")?.click(); } },
    { cmd: "/binary", desc: "Play 45s Binary Speed Blitz", tag: "GAME", run: () => { jump("mini-arcade"); document.querySelector("#tab-binary")?.click(); } },
    { cmd: "/lander", desc: "Play Lunar Precision Lander", tag: "GAME", run: () => { jump("mini-arcade"); document.querySelector("#tab-lander")?.click(); } },
    { cmd: "/snake", desc: "Play Cyber Neon Snake", tag: "GAME", run: () => { jump("mini-arcade"); document.querySelector("#tab-snake")?.click(); } },
    { cmd: "/globe", desc: "Jump to 3D Smart-Earth Globe", tag: "3D", run: () => jump("cities") },
    { cmd: "/robots", desc: "Jump to 3D Robot Studio", tag: "3D", run: () => jump("robot-studio") },
    { cmd: "/quiz", desc: "Jump to Interactive Tech Quiz", tag: "GAME", run: () => jump("tech-quiz") },
    { cmd: "/tour", desc: "Start Friday's Guided Site Tour", tag: "DEMO", run: () => document.querySelector("#friday-tour-start")?.click() },
    { cmd: "/dark", desc: "Switch to Deep Space Dark Theme", tag: "THEME", run: () => { if (document.documentElement.dataset.theme !== "dark") document.querySelector("#theme-toggle")?.click(); } },
    { cmd: "/light", desc: "Switch to Paper-Bright Light Theme", tag: "THEME", run: () => { if (document.documentElement.dataset.theme === "dark") document.querySelector("#theme-toggle")?.click(); } }
  ];

  let filtered = [...commands];
  let selectedIdx = 0;

  const renderList = () => {
    const q = input.value.trim().toLowerCase();
    filtered = commands.filter(c => c.cmd.includes(q) || c.desc.toLowerCase().includes(q) || c.tag.toLowerCase().includes(q));
    selectedIdx = Math.min(selectedIdx, Math.max(0, filtered.length - 1));
    listEl.replaceChildren(...filtered.map((item, i) => {
      const li = document.createElement("li");
      li.className = `cmd-item${i === selectedIdx ? " is-selected" : ""}`;
      li.setAttribute("role", "option");
      li.innerHTML = `<div class="cmd-item-left"><code>${item.cmd}</code><span>${item.desc}</span></div><small>${item.tag}</small>`;
      li.addEventListener("click", () => runSelected(i));
      return li;
    }));
    if (!filtered.length) {
      listEl.innerHTML = '<li class="cmd-item"><span>No matching command. Try /warp, /qubit, /draw, or /eye.</span></li>';
    }
  };

  const runSelected = idx => {
    const item = filtered[idx];
    if (!item) return;
    dialog.close();
    window.futureTechSfx?.("neural");
    item.run();
  };

  const openPalette = () => {
    if (dialog.open) return;
    input.value = "";
    selectedIdx = 0;
    renderList();
    dialog.showModal();
    input.focus();
    window.futureTechSfx?.("holo");
  };

  toggleBtn?.addEventListener("click", openPalette);
  closeBtn?.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
  input.addEventListener("input", () => { selectedIdx = 0; renderList(); });
  input.addEventListener("keydown", e => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      selectedIdx = (selectedIdx + 1) % Math.max(1, filtered.length);
      renderList();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      selectedIdx = (selectedIdx - 1 + Math.max(1, filtered.length)) % Math.max(1, filtered.length);
      renderList();
    } else if (e.key === "Enter") {
      e.preventDefault();
      runSelected(selectedIdx);
    }
  });

  document.addEventListener("keydown", e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (dialog.open) dialog.close();
      else openPalette();
    }
  });
}

/* =========================================================
   V9: INTERACTIVE 3D SMART-EARTH GLOBE (THREE.JS)
   ========================================================= */
async function setupSmartEarthGlobe(reducedMotion) {
  const wrap = document.querySelector("#smart-earth-wrap");
  const canvas = document.querySelector("#smart-earth-canvas");
  if (!wrap || !canvas) return;

  try {
    const THREE = await import("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js");
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
    camera.position.set(0, 0.7, 4.3);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.3));
    renderer.setClearColor(0x000000, 0);

    const globeGroup = new THREE.Group();
    scene.add(globeGroup);

    // Core dark ocean sphere + holographic wireframe lat/lon shell
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(1.18, 32, 24),
      new THREE.MeshBasicMaterial({ color: 0x0b2559, transparent: true, opacity: 0.92 })
    );
    const wire = new THREE.Mesh(
      new THREE.SphereGeometry(1.205, 22, 16),
      new THREE.MeshBasicMaterial({ color: 0x38f2ff, wireframe: true, transparent: true, opacity: 0.28 })
    );
    const atmosphere = new THREE.Mesh(
      new THREE.SphereGeometry(1.3, 28, 20),
      new THREE.MeshBasicMaterial({ color: 0x38f2ff, transparent: true, opacity: 0.12, side: THREE.BackSide })
    );
    globeGroup.add(core, wire, atmosphere);

    // 8 glowing smart-city beacons on the globe surface
    const beaconCoords = [
      [21, 72], [35, 139], [51, 0], [40, -74], [-33, 151], [1, 103], [-23, -46], [48, 2]
    ];
    const beacons = [];
    beaconCoords.forEach(([lat, lon], idx) => {
      const phi = (90 - lat) * (Math.PI / 180);
      const theta = (lon + 180) * (Math.PI / 180);
      const r = 1.22;
      const x = -r * Math.sin(phi) * Math.cos(theta);
      const z = r * Math.sin(phi) * Math.sin(theta);
      const y = r * Math.cos(phi);
      const dot = new THREE.Mesh(
        new THREE.SphereGeometry(0.042, 10, 10),
        new THREE.MeshBasicMaterial({ color: idx % 2 === 0 ? 0x5af0d2 : 0xff4fd8 })
      );
      dot.position.set(x, y, z);
      globeGroup.add(dot);
      beacons.push(dot);
    });

    // 3 Orbiting Satellite Rings & Satellites
    const orbits = [
      { r: 1.56, tiltX: 0.45, tiltZ: 0.25, speed: 0.018, color: 0x38f2ff, angle: 0 },
      { r: 1.72, tiltX: -0.6, tiltZ: 0.5, speed: -0.013, color: 0xa78bfa, angle: 2.1 },
      { r: 1.86, tiltX: 0.95, tiltZ: -0.35, speed: 0.015, color: 0xff4fd8, angle: 4.2 }
    ].map(cfg => {
      const pivot = new THREE.Group();
      pivot.rotation.set(cfg.tiltX, 0, cfg.tiltZ);
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(cfg.r, 0.006, 6, 84),
        new THREE.MeshBasicMaterial({ color: cfg.color, transparent: true, opacity: 0.35 })
      );
      ring.rotation.x = Math.PI / 2;
      const sat = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.065, 0),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      pivot.add(ring, sat);
      scene.add(pivot);
      return { ...cfg, sat };
    });

    let dragging = false, px = 0, py = 0, visible = false, t = 0;

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      renderer.setSize(rect.width, rect.height, false);
      camera.aspect = rect.width / rect.height;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    };

    canvas.addEventListener("pointerdown", e => {
      dragging = true; px = e.clientX; py = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", e => {
      if (!dragging) return;
      globeGroup.rotation.y += (e.clientX - px) * 0.012;
      globeGroup.rotation.x = Math.max(-0.8, Math.min(0.8, globeGroup.rotation.x + (e.clientY - py) * 0.008));
      px = e.clientX; py = e.clientY;
      if (reducedMotion) renderer.render(scene, camera);
    });
    const endDrag = () => { dragging = false; };
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);

    const animate = () => {
      if (!visible) return;
      if (!document.hidden && !document.body.classList.contains("hand-tracking-active")) {
        t += 0.04;
        if (!dragging) globeGroup.rotation.y += 0.0045;
        beacons.forEach((b, i) => {
          const s = 0.85 + Math.sin(t + i) * 0.32;
          b.scale.setScalar(s);
        });
        orbits.forEach(o => {
          o.angle += o.speed;
          o.sat.position.set(Math.cos(o.angle) * o.r, 0, Math.sin(o.angle) * o.r);
          o.sat.rotation.y += 0.05;
        });
        renderer.render(scene, camera);
      }
      requestAnimationFrame(animate);
    };

    if ("ResizeObserver" in window) new ResizeObserver(resize).observe(wrap);
    else window.addEventListener("resize", resize);
    resize();
    wrap.classList.add("is-live");

    if ("IntersectionObserver" in window && !reducedMotion) {
      new IntersectionObserver(entries => {
        const was = visible;
        visible = entries[0].isIntersecting;
        if (visible && !was) animate();
      }, { threshold: 0.05 }).observe(wrap);
    } else if (!reducedMotion) {
      visible = true;
      animate();
    }
  } catch {
    wrap.hidden = true;
  }
}

/* =========================================================
   V9: QUANTUM QUBIT SIMULATOR (BLOCH SPHERE)
   ========================================================= */
function setupQubitLab() {
  const canvas = document.querySelector("#qubit-canvas");
  const ketEl = document.querySelector("#qubit-ket");
  const p0Bar = document.querySelector("#q-prob-0");
  const p1Bar = document.querySelector("#q-prob-1");
  const p0Val = document.querySelector("#q-prob-0-val");
  const p1Val = document.querySelector("#q-prob-1-val");
  const logEl = document.querySelector("#qubit-log");
  const statsEl = document.querySelector("#qubit-stats");
  if (!canvas || !ketEl) return;

  const ctx = canvas.getContext("2d");
  // State on Bloch sphere: theta (0=|0>, PI=|1>, PI/2=superposition), phi (phase)
  let theta = 0;
  let targetTheta = 0;
  let phi = 0;
  let targetPhi = 0;
  let count0 = 0;
  let count1 = 0;

  const prob1 = () => Math.pow(Math.sin(targetTheta / 2), 2);

  const updateReadouts = msg => {
    const p1 = Math.round(prob1() * 100);
    const p0 = 100 - p1;
    p0Bar.style.width = `${p0}%`;
    p1Bar.style.width = `${p1}%`;
    p0Val.textContent = `${p0}%`;
    p1Val.textContent = `${p1}%`;

    if (p0 === 100) ketEl.textContent = "|0⟩";
    else if (p1 === 100) ketEl.textContent = "|1⟩";
    else if (Math.abs((targetPhi % (Math.PI * 2)) - Math.PI) < 0.2) ketEl.textContent = "|-⟩";
    else ketEl.textContent = "|+⟩";

    if (msg && logEl) logEl.innerHTML = msg;
    if (statsEl) statsEl.innerHTML = `Measured so far — <b>${count0}</b>× |0⟩ · <b>${count1}</b>× |1⟩`;
  };

  document.querySelector("#gate-h")?.addEventListener("click", () => {
    // Hadamard toggles between basis states and superposition
    if (Math.abs(targetTheta - Math.PI / 2) < 0.1) {
      targetTheta = Math.abs((targetPhi % (Math.PI * 2))) > 1 ? Math.PI : 0;
      targetPhi = 0;
      updateReadouts("Applied <strong>Hadamard (H)</strong> again: Interference returned the qubit to a definite state!");
    } else {
      targetPhi = targetTheta > Math.PI / 2 ? Math.PI : 0;
      targetTheta = Math.PI / 2;
      updateReadouts("Applied <strong>Hadamard (H)</strong>: Qubit is now in 50/50 <strong>Superposition</strong> of |0⟩ and |1⟩!");
    }
    window.futureTechSfx?.("neural");
  });

  document.querySelector("#gate-x")?.addEventListener("click", () => {
    targetTheta = Math.PI - targetTheta;
    updateReadouts("Applied <strong>Pauli-X (NOT)</strong>: Flipped the qubit state vertically across the Bloch sphere.");
    window.futureTechSfx?.("holo");
  });

  document.querySelector("#gate-z")?.addEventListener("click", () => {
    targetPhi += Math.PI;
    updateReadouts("Applied <strong>Phase Gate (Z)</strong>: Rotated the quantum phase by 180° (probabilities stay equal, interference flips!).");
    window.futureTechSfx?.("neural");
  });

  document.querySelector("#gate-reset")?.addEventListener("click", () => {
    targetTheta = 0;
    targetPhi = 0;
    updateReadouts("Qubit reset to ground state <strong>|0⟩</strong>.");
    window.futureTechSfx?.("click");
  });

  document.querySelector("#qubit-measure")?.addEventListener("click", () => {
    const wasSuper = Math.abs(targetTheta - Math.PI / 2) < 0.25;
    const outcome = Math.random() < prob1() ? 1 : 0;
    if (outcome === 0) { count0++; targetTheta = 0; }
    else { count1++; targetTheta = Math.PI; }
    targetPhi = 0;
    window.futureTechSfx?.("measure");
    if (wasSuper) window.futureTechUnlock?.("qubit");
    updateReadouts(`⚡ <strong>Wave function collapsed!</strong> Measurement returned classical bit <strong>|${outcome}⟩</strong>.`);
  });

  document.querySelector("#qubit-100")?.addEventListener("click", () => {
    const p = prob1();
    let r0 = 0, r1 = 0;
    for (let i = 0; i < 100; i++) {
      if (Math.random() < p) r1++;
      else r0++;
    }
    count0 += r0;
    count1 += r1;
    window.futureTechSfx?.("measure");
    if (p > 0.1 && p < 0.9) window.futureTechUnlock?.("qubit");
    updateReadouts(`🧪 <strong>100× Quantum Shots:</strong> Measured <strong>${r0}</strong>× |0⟩ and <strong>${r1}</strong>× |1⟩!`);
  });

  let spin = 0;
  const drawBloch = () => {
    if (!document.hidden && ctx) {
      theta += (targetTheta - theta) * 0.12;
      phi += (targetPhi - phi) * 0.12;
      spin += 0.012;

      const w = canvas.width, h = canvas.height;
      const cx = w / 2, cy = h / 2, r = 112;
      ctx.clearRect(0, 0, w, h);

      // Outer glowing sphere
      const grad = ctx.createRadialGradient(cx - 28, cy - 28, 12, cx, cy, r);
      grad.addColorStop(0, "rgba(56, 242, 255, 0.22)");
      grad.addColorStop(0.7, "rgba(18, 34, 84, 0.35)");
      grad.addColorStop(1, "rgba(56, 242, 255, 0.05)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(56, 242, 255, 0.42)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Equator & meridian ellipses
      ctx.strokeStyle = "rgba(167, 139, 250, 0.35)";
      ctx.beginPath();
      ctx.ellipse(cx, cy, r, r * 0.32, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, cy, r * 0.32, r, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Axes & Labels
      ctx.fillStyle = "#9fd8ff";
      ctx.font = "700 13px 'IBM Plex Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText("|0⟩", cx, cy - r - 10);
      ctx.fillText("|1⟩", cx, cy + r + 20);

      // Qubit State Vector Arrow
      const vx = Math.sin(theta) * Math.cos(phi + spin) * r;
      const vy = -Math.cos(theta) * r;
      const vz = Math.sin(theta) * Math.sin(phi + spin) * (r * 0.3);
      const tx = cx + vx;
      const ty = cy + vy + vz;

      ctx.strokeStyle = "#38f2ff";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(tx, ty);
      ctx.stroke();

      ctx.fillStyle = "#ff4fd8";
      ctx.shadowColor = "#ff4fd8";
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(tx, ty, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
    requestAnimationFrame(drawBloch);
  };
  updateReadouts();
  requestAnimationFrame(drawBloch);
}

/* =========================================================
   V9: AIR-DRAW HOLOGRAM STUDIO (MOUSE + HAND + EYE DRAWING)
   ========================================================= */
function setupHoloDraw() {
  const canvas = document.querySelector("#holo-canvas");
  const colorBtns = [...document.querySelectorAll(".holo-color")];
  const sizeSlider = document.querySelector("#holo-size");
  const symBtn = document.querySelector("#holo-symmetry");
  const airBtn = document.querySelector("#holo-air-toggle");
  const clearBtn = document.querySelector("#holo-clear");
  const saveBtn = document.querySelector("#holo-save");
  const hintEl = document.querySelector("#holo-canvas-hint");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  let color = "#38f2ff";
  let size = 5;
  let mirror = false;
  let airEnabled = true;
  let drawing = false;
  let lx = 0, ly = 0;
  let airDrawing = false;
  let ax = 0, ay = 0;
  let unlocked = false;

  const syncCanvasRes = () => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const prev = document.createElement("canvas");
    prev.width = canvas.width;
    prev.height = canvas.height;
    prev.getContext("2d").drawImage(canvas, 0, 0);
    canvas.width = Math.round(rect.width);
    canvas.height = Math.round(rect.height);
    ctx.drawImage(prev, 0, 0, canvas.width, canvas.height);
  };
  syncCanvasRes();
  window.addEventListener("resize", syncCanvasRes, { passive: true });

  const drawSegment = (x1, y1, x2, y2) => {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = size;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.shadowColor = color;
    ctx.shadowBlur = size * 3;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    if (mirror) {
      ctx.beginPath();
      ctx.moveTo(canvas.width - x1, y1);
      ctx.lineTo(canvas.width - x2, y2);
      ctx.stroke();
    }
    ctx.restore();
    if (hintEl) hintEl.hidden = true;
    if (!unlocked) {
      unlocked = true;
      window.futureTechUnlock?.("holo");
    }
  };

  const toLocal = (clientX, clientY) => {
    const r = canvas.getBoundingClientRect();
    return [clientX - r.left, clientY - r.top, r];
  };

  canvas.addEventListener("pointerdown", e => {
    drawing = true;
    const [x, y] = toLocal(e.clientX, e.clientY);
    lx = x; ly = y;
    canvas.setPointerCapture(e.pointerId);
    drawSegment(x, y, x + 0.1, y + 0.1);
  });
  canvas.addEventListener("pointermove", e => {
    if (!drawing) return;
    const [x, y] = toLocal(e.clientX, e.clientY);
    drawSegment(lx, ly, x, y);
    lx = x; ly = y;
  });
  const stopDraw = () => { drawing = false; };
  canvas.addEventListener("pointerup", stopDraw);
  canvas.addEventListener("pointercancel", stopDraw);

  // Expose Air-Draw bridge for Hand Controls & Eye Control!
  window.futureTechAirDraw = (clientX, clientY, active, isEye = false) => {
    if (!airEnabled) return false;
    const [x, y, r] = toLocal(clientX, clientY);
    const inside = x >= 0 && y >= 0 && x <= r.width && y <= r.height;
    if (!active || !inside) {
      airDrawing = false;
      return false;
    }
    if (!airDrawing) {
      airDrawing = true;
      ax = x; ay = y;
      return !isEye;
    }
    if (Math.hypot(x - ax, y - ay) > 2) {
      drawSegment(ax, ay, x, y);
      ax = x; ay = y;
    }
    return !isEye;
  };

  colorBtns.forEach(btn => btn.addEventListener("click", () => {
    color = btn.dataset.color;
    colorBtns.forEach(b => b.classList.toggle("is-active", b === btn));
  }));
  sizeSlider?.addEventListener("input", () => { size = Number(sizeSlider.value) || 5; });
  symBtn?.addEventListener("click", () => {
    mirror = !mirror;
    symBtn.setAttribute("aria-pressed", String(mirror));
    symBtn.textContent = mirror ? "✦ Mirror: On" : "✦ Mirror: Off";
  });
  airBtn?.addEventListener("click", () => {
    airEnabled = !airEnabled;
    airBtn.setAttribute("aria-pressed", String(airEnabled));
    airBtn.textContent = airEnabled ? "✋/👁️ Air-Draw: On" : "✋/👁️ Air-Draw: Off";
  });
  clearBtn?.addEventListener("click", () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (hintEl) hintEl.hidden = false;
  });
  saveBtn?.addEventListener("click", () => {
    const out = document.createElement("canvas");
    out.width = canvas.width;
    out.height = canvas.height;
    const octx = out.getContext("2d");
    octx.fillStyle = "#040714";
    octx.fillRect(0, 0, out.width, out.height);
    octx.drawImage(canvas, 0, 0);
    const a = document.createElement("a");
    a.download = "future-tech-hologram.png";
    a.href = out.toDataURL("image/png");
    a.click();
    window.futureTechSfx?.("holo");
  });
}

/* =========================================================
   V9: LIVE FACE-EXPRESSION REACTOR (WEBCAM + DEMO TRIGGERS)
   ========================================================= */
function setupFaceReactor() {
  const startBtn = document.querySelector("#face-cam-btn");
  const stopBtn = document.querySelector("#face-stop-btn");
  const video = document.querySelector("#face-reactor-video");
  const emojiEl = document.querySelector("#face-holo-emoji");
  const labelEl = document.querySelector("#face-holo-label");
  const subEl = document.querySelector("#face-holo-sub");
  const barSmile = document.querySelector("#bar-smile");
  const barWow = document.querySelector("#bar-wow");
  const barBrow = document.querySelector("#bar-brow");
  const valSmile = document.querySelector("#val-smile");
  const valWow = document.querySelector("#val-wow");
  const valBrow = document.querySelector("#val-brow");
  const demoBtns = [...document.querySelectorAll(".face-demo-btn")];
  if (!startBtn || !emojiEl) return;

  let stream = null;
  let landmarker = null;
  let rafId = 0;
  let lastTrigger = 0;

  const setMeters = (smile, wow, brow) => {
    const s = Math.round(smile * 100);
    const w = Math.round(wow * 100);
    const b = Math.round(brow * 100);
    if (barSmile) barSmile.style.width = `${s}%`;
    if (barWow) barWow.style.width = `${w}%`;
    if (barBrow) barBrow.style.width = `${b}%`;
    if (valSmile) valSmile.textContent = `${s}%`;
    if (valWow) valWow.textContent = `${w}%`;
    if (valBrow) valBrow.textContent = `${b}%`;
  };

  const triggerReaction = (type, fromCamera = false) => {
    const now = performance.now();
    if (fromCamera && now - lastTrigger < 1900) return;
    lastTrigger = now;

    if (type === "smile") {
      emojiEl.textContent = "😊";
      labelEl.textContent = "JOY DETECTED · DREAM AURA";
      subEl.textContent = "Mood shifted to Dream + Neon Sparkle!";
      document.body.dataset.mood = "dream";
      window.futureTechReact?.("✨");
      window.futureTechReact?.("😊");
      window.futureTechSfx?.("holo");
      if (!fromCamera) setMeters(0.94, 0.14, 0.22);
    } else if (type === "wow") {
      emojiEl.textContent = "🤯";
      labelEl.textContent = "AMAZEMENT · WARP SURGE";
      subEl.textContent = "Launched holographic rocket & warp chime!";
      window.futureTechReact?.("🚀");
      window.futureTechReact?.("🤯");
      window.futureTechSfx?.("warp");
      if (!fromCamera) setMeters(0.28, 0.92, 0.74);
    } else if (type === "curious") {
      emojiEl.textContent = "🧐";
      labelEl.textContent = "CURIOSITY · QUANTUM SCAN";
      subEl.textContent = "Mood shifted to Create + Neural Sync!";
      document.body.dataset.mood = "create";
      window.futureTechReact?.("⚡");
      window.futureTechSfx?.("neural");
      if (!fromCamera) setMeters(0.18, 0.25, 0.91);
    }
    emojiEl.style.transform = "scale(1.25)";
    window.setTimeout(() => { emojiEl.style.transform = "scale(1)"; }, 260);
  };

  demoBtns.forEach(btn => btn.addEventListener("click", () => triggerReaction(btn.dataset.expr, false)));

  const stopCamera = () => {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    stream?.getTracks().forEach(t => t.stop());
    stream = null;
    if (landmarker) {
      try { landmarker.close(); } catch { /* ignore */ }
      landmarker = null;
    }
    if (video) { video.srcObject = null; video.hidden = true; }
    startBtn.hidden = false;
    startBtn.disabled = false;
    if (stopBtn) stopBtn.hidden = true;
    labelEl.textContent = "CAMERA STOPPED";
    subEl.textContent = "Start camera or tap a Demo React button";
  };

  stopBtn?.addEventListener("click", stopCamera);

  startBtn.addEventListener("click", async () => {
    startBtn.disabled = true;
    labelEl.textContent = "INITIALIZING SENSOR…";
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("no-cam");
      stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: "user", width: { ideal: 320 }, height: { ideal: 240 } } });
      video.srcObject = stream;
      video.hidden = false;
      await video.play();
      startBtn.hidden = true;
      stopBtn.hidden = false;

      const { FilesetResolver, FaceLandmarker } = await import("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/vision_bundle.mjs");
      const vision = await FilesetResolver.forVisionTasks("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm");
      landmarker = await FaceLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
          delegate: "GPU"
        },
        outputFaceBlendshapes: true,
        runningMode: "VIDEO",
        numFaces: 1
      });

      labelEl.textContent = "FACE REACTOR ONLINE";
      subEl.textContent = "Smile, look amazed, or raise eyebrows!";
      let lastInf = 0, lastTs = 0;

      const loop = () => {
        if (!stream || !landmarker) return;
        const now = performance.now();
        if (video.readyState >= 2 && now - lastInf > 65) {
          lastInf = now;
          lastTs = Math.max(lastTs + 1, Math.round(now));
          try {
            const cats = landmarker.detectForVideo(video, lastTs).faceBlendshapes?.[0]?.categories || [];
            const score = name => cats.find(c => c.categoryName === name)?.score || 0;
            const smile = (score("mouthSmileLeft") + score("mouthSmileRight")) * 0.5;
            const wow = score("jawOpen");
            const brow = score("browInnerUp");
            setMeters(smile, wow, brow);

            if (wow > 0.45) triggerReaction("wow", true);
            else if (smile > 0.55) triggerReaction("smile", true);
            else if (brow > 0.52) triggerReaction("curious", true);
          } catch { /* ignore */ }
        }
        rafId = requestAnimationFrame(loop);
      };
      rafId = requestAnimationFrame(loop);
    } catch {
      stopCamera();
      labelEl.textContent = "CAMERA UNAVAILABLE";
      subEl.textContent = "Try the Demo React buttons on the right!";
    }
  });
}

/* =========================================================
   V9: HOLOGRAM AUDIENCE REACTIONS DOCK
   ========================================================= */
function setupAudienceReactions() {
  const stage = document.querySelector("#reaction-stage");
  const hypeEl = document.querySelector("#reaction-hype");
  const buttons = [...document.querySelectorAll(".react-btn")];
  if (!stage) return;

  let hype = 0;

  const spawnReaction = emoji => {
    hype++;
    if (hypeEl) hypeEl.textContent = String(hype);
    window.futureTechSfx?.("react");

    // Launch 2 glowing particles per tap
    for (let i = 0; i < 2; i++) {
      const p = document.createElement("span");
      p.className = "holo-particle";
      p.textContent = emoji;
      const leftPct = 14 + Math.random() * 72;
      const drift = (Math.random() - 0.5) * 90;
      p.style.left = `${leftPct}%`;
      p.style.setProperty("--drift", `${drift.toFixed(0)}px`);
      p.style.animationDelay = `${i * 90}ms`;
      stage.appendChild(p);
      window.setTimeout(() => p.remove(), 2400);
    }
  };

  buttons.forEach(btn => btn.addEventListener("click", () => spawnReaction(btn.dataset.react)));
  window.futureTechReact = spawnReaction;
}


/* =========================================================
   V11-1: SIDEWAYS MISSION LOG REEL (SCROLL-DRIVEN HORIZONTAL)
   ========================================================= */
function setupMissionReel(reducedMotion) {
  const section = document.querySelector("#mission-reel");
  const viewport = document.querySelector("#reel-viewport");
  const track = document.querySelector("#reel-track");
  const frames = [...document.querySelectorAll(".reel-frame")];
  const counterEl = document.querySelector("#reel-counter");
  const fillEl = document.querySelector("#reel-progress-fill");
  const prevBtn = document.querySelector("#reel-prev");
  const nextBtn = document.querySelector("#reel-next");
  if (!section || !viewport || !track || !frames.length) return;

  let manualOffset = 0;
  let lastProgress = -1;

  const updateReel = () => {
    const rect = section.getBoundingClientRect();
    const vh = window.innerHeight || 1;
    if (rect.bottom > 0 && rect.top < vh) {
      const span = Math.max(1, rect.height - vh);
      const rawP = Math.max(0, Math.min(1, -rect.top / span));
      const p = Math.max(0, Math.min(1, rawP + manualOffset));

      const maxShift = Math.max(0, track.scrollWidth - viewport.clientWidth);
      if (Math.abs(p - lastProgress) > 0.0002 || lastProgress === -1) {
        lastProgress = p;
        const tx = -p * maxShift;
        track.style.transform = `translate3d(${tx.toFixed(1)}px, 0, 0)`;

        // Find frame closest to viewport horizontal center
        const centerX = viewport.getBoundingClientRect().left + viewport.clientWidth / 2;
        let closestIdx = 0;
        let minDist = Infinity;
        frames.forEach((frame, idx) => {
          const fr = frame.getBoundingClientRect();
          const dist = Math.abs((fr.left + fr.width / 2) - centerX);
          if (dist < minDist) {
            minDist = dist;
            closestIdx = idx;
          }
        });

        frames.forEach((frame, idx) => frame.classList.toggle("is-focus", idx === closestIdx));
        if (counterEl) counterEl.textContent = `FRAME 0${closestIdx + 1} / 0${frames.length}`;
        if (fillEl) fillEl.style.width = `${Math.max(18, p * 100)}%`;
      }
    }
    if (!reducedMotion) requestAnimationFrame(updateReel);
  };

  const scrollToFrame = dir => {
    const rect = section.getBoundingClientRect();
    const span = Math.max(1, rect.height - (window.innerHeight || 1));
    const step = span / Math.max(1, frames.length - 1);
    window.scrollBy({ top: dir * step, behavior: "smooth" });
  };
  prevBtn?.addEventListener("click", () => scrollToFrame(-1));
  nextBtn?.addEventListener("click", () => scrollToFrame(1));

  if (reducedMotion) {
    updateReel();
    window.addEventListener("scroll", updateReel, { passive: true });
  } else {
    requestAnimationFrame(updateReel);
  }
}

/* =========================================================
   V11-2: LUNAR MISSION CLASSES & PNG BOARDING PASS GENERATOR
   ========================================================= */
function setupLunarBoarding() {
  const classBtns = [...document.querySelectorAll(".mission-class-card")];
  const nameInput = document.querySelector("#bp-name");
  const roleSelect = document.querySelector("#bp-role");
  const dlBtn = document.querySelector("#bp-download-btn");
  const seatBtn = document.querySelector("#bp-random-seat");
  const statusEl = document.querySelector("#bp-status");
  const prevClass = document.querySelector("#bp-preview-class");
  const prevName = document.querySelector("#bp-preview-name");
  const prevRole = document.querySelector("#bp-preview-role");
  const prevSeat = document.querySelector("#bp-preview-seat");
  const prevSerial = document.querySelector("#bp-preview-serial");
  const dEl = document.querySelector("#lc-days");
  const hEl = document.querySelector("#lc-hours");
  const mEl = document.querySelector("#lc-mins");
  const sEl = document.querySelector("#lc-secs");
  if (!classBtns.length || !nameInput) return;

  // Live Launch Window Countdown (42 days + ticking live from current time)
  const targetTs = Date.now() + (42 * 86400 + 14 * 3600 + 28 * 60 + 19) * 1000;
  const tickClock = () => {
    const diff = Math.max(0, Math.floor((targetTs - Date.now()) / 1000));
    const days = Math.floor(diff / 86400);
    const hrs = Math.floor((diff % 86400) / 3600);
    const mins = Math.floor((diff % 3600) / 60);
    const secs = diff % 60;
    if (dEl) dEl.textContent = String(days).padStart(2, "0");
    if (hEl) hEl.textContent = String(hrs).padStart(2, "0");
    if (mEl) mEl.textContent = String(mins).padStart(2, "0");
    if (sEl) sEl.textContent = String(secs).padStart(2, "0");
  };
  tickClock();
  window.setInterval(tickClock, 1000);

  const classMap = {
    orbiter: { label: "ORBITER · 06 DAYS", dest: "LOW LUNAR ORBIT", accent: "#38f2ff" },
    lander: { label: "LANDER · 10 DAYS", dest: "MARE TRANQUILLITATIS", accent: "#ff4fd8" },
    resident: { label: "RESIDENT · 28 DAYS", dest: "BASE TRANQUILLITY", accent: "#a78bfa" }
  };
  let activeClass = "lander";
  let seatId = "SLN-04A";
  let serialId = "SLN-2026-8492";

  const syncPreview = () => {
    const info = classMap[activeClass];
    const cleanName = (nameInput.value.trim() || "FUTURE EXPLORER").toUpperCase();
    const cleanRole = (roleSelect?.value || "AI SYSTEMS ENGINEER").toUpperCase();
    if (prevClass) prevClass.textContent = info.label;
    if (prevName) prevName.textContent = cleanName;
    if (prevRole) prevRole.textContent = cleanRole;
    if (prevSeat) prevSeat.textContent = seatId;
    if (prevSerial) prevSerial.textContent = serialId;
  };

  classBtns.forEach(btn => btn.addEventListener("click", () => {
    activeClass = btn.dataset.class || "lander";
    classBtns.forEach(b => {
      const sel = b === btn;
      b.classList.toggle("is-selected", sel);
      b.setAttribute("aria-pressed", String(sel));
      const pill = b.querySelector(".mc-select-pill");
      if (pill) pill.textContent = sel ? "Selected ✓" : `Select ${b.querySelector("h3")?.textContent || ""}`;
    });
    syncPreview();
    window.futureTechSfx?.("holo");
  }));

  nameInput.addEventListener("input", syncPreview);
  roleSelect?.addEventListener("change", syncPreview);

  seatBtn?.addEventListener("click", () => {
    const deck = String(Math.floor(Math.random() * 9) + 1).padStart(2, "0");
    const col = ["A", "B", "C", "D"][Math.floor(Math.random() * 4)];
    seatId = `SLN-${deck}${col}`;
    serialId = `SLN-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    syncPreview();
    window.futureTechSfx?.("neural");
  });

  // Render crisp high-res downloadable PNG Boarding Pass
  dlBtn?.addEventListener("click", () => {
    const info = classMap[activeClass];
    const passName = (nameInput.value.trim() || "FUTURE EXPLORER").toUpperCase();
    const passRole = (roleSelect?.value || "AI SYSTEMS ENGINEER").toUpperCase();

    const c = document.createElement("canvas");
    c.width = 1000;
    c.height = 500;
    const ctx = c.getContext("2d");

    // Background gradient
    const bg = ctx.createLinearGradient(0, 0, 1000, 500);
    bg.addColorStop(0, "#0a163b");
    bg.addColorStop(0.55, "#171447");
    bg.addColorStop(1, "#060b20");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1000, 500);

    // Holographic corner glow
    const g1 = ctx.createRadialGradient(140, 80, 10, 140, 80, 320);
    g1.addColorStop(0, "rgba(56, 242, 255, 0.28)");
    g1.addColorStop(1, "rgba(56, 242, 255, 0)");
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, 1000, 500);

    const g2 = ctx.createRadialGradient(880, 420, 10, 880, 420, 300);
    g2.addColorStop(0, "rgba(255, 79, 216, 0.25)");
    g2.addColorStop(1, "rgba(255, 79, 216, 0)");
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, 1000, 500);

    // Border frame
    ctx.strokeStyle = "#38f2ff";
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, 960, 460);

    // Header
    ctx.fillStyle = "#7ef7ff";
    ctx.font = "700 18px monospace";
    ctx.fillText("SELENE × FUTURE.TECH // OFFICIAL LUNAR BOARDING PASS", 56, 74);

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 40px sans-serif";
    ctx.fillText("EARTH  ───▶  MOON", 56, 128);

    // Class Pill
    ctx.fillStyle = info.accent;
    ctx.fillRect(670, 54, 275, 46);
    ctx.fillStyle = "#05091d";
    ctx.font = "800 20px monospace";
    ctx.fillText(info.label, 692, 84);

    // Dashed Divider
    ctx.strokeStyle = "rgba(56, 242, 255, 0.45)";
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.moveTo(56, 160);
    ctx.lineTo(944, 160);
    ctx.stroke();
    ctx.setLineDash([]);

    // Passenger Info Grid
    const field = (label, val, x, y) => {
      ctx.fillStyle = "#93a7d1";
      ctx.font = "700 15px monospace";
      ctx.fillText(label, x, y);
      ctx.fillStyle = "#ffffff";
      ctx.font = "800 26px sans-serif";
      ctx.fillText(val, x, y + 34);
    };
    field("PASSENGER", passName, 56, 212);
    field("MISSION ROLE", passRole, 500, 212);
    field("DESTINATION", info.dest, 56, 306);
    field("LAUNCH PAD & SEAT", `PAD 39X · ${seatId}`, 500, 306);

    // Barcode & Serial
    ctx.strokeStyle = "rgba(56, 242, 255, 0.45)";
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.moveTo(56, 384);
    ctx.lineTo(944, 384);
    ctx.stroke();
    ctx.setLineDash([]);

    let bx = 56;
    for (let i = 0; i < 42; i++) {
      const bw = i % 3 === 0 ? 7 : i % 5 === 0 ? 2 : 4;
      ctx.fillStyle = i % 4 === 0 ? "#38f2ff" : i % 7 === 0 ? "#ff4fd8" : "#ffffff";
      ctx.fillRect(bx, 408, bw, 46);
      bx += bw + 4;
    }
    ctx.fillStyle = "#7ef7ff";
    ctx.font = "700 22px monospace";
    ctx.fillText(serialId, 710, 440);

    const a = document.createElement("a");
    a.download = `SELENE-Boarding-Pass-${passName.replace(/[^A-Z0-9]+/g, "-")}.png`;
    a.href = c.toDataURL("image/png");
    a.click();

    window.futureTechSfx?.("win");
    window.futureTechUnlock?.("lunar");
    if (statusEl) statusEl.textContent = `✅ Downloaded PNG Boarding Pass for ${passName}!`;
  });

  syncPreview();
}

/* =========================================================
   V11-3: TRAIN-AN-AI VISUAL NEURAL NETWORK (LUNAR LANDER)
   ========================================================= */
function setupAITrainer() {
  const canvas = document.querySelector("#ai-net-canvas");
  const slopeIn = document.querySelector("#ai-slope");
  const sunIn = document.querySelector("#ai-sun");
  const fuelIn = document.querySelector("#ai-fuel");
  const slopeVal = document.querySelector("#ai-slope-val");
  const sunVal = document.querySelector("#ai-sun-val");
  const fuelVal = document.querySelector("#ai-fuel-val");
  const pill = document.querySelector("#ai-decision-pill");
  const trainBtn = document.querySelector("#ai-train-btn");
  const epochEl = document.querySelector("#ai-epoch-readout");
  const presets = [...document.querySelectorAll("[data-ai-preset]")];
  if (!canvas || !slopeIn || !sunIn || !fuelIn) return;

  const ctx = canvas.getContext("2d");
  let epochs = 10;
  let accuracy = 91;
  let pulseOffset = 0;

  // Weights from 3 inputs (flatness, sunlight, fuel) -> 4 hidden neurons -> 2 outputs (Safe, Abort)
  let wIH = [
    [0.95, 0.35, 0.3],
    [0.4, 0.85, 0.45],
    [0.25, 0.35, 0.95],
    [-0.85, -0.45, -0.7]
  ];
  let wHO = [
    [0.9, 0.75, 0.95, -0.95], // Safe Landing
    [-0.9, -0.65, -0.9, 1.05] // Abort
  ];

  const sigmoid = x => 1 / (1 + Math.exp(-x));

  const forward = () => {
    const slope = Number(slopeIn.value);
    const sun = Number(sunIn.value);
    const fuel = Number(fuelIn.value);
    if (slopeVal) slopeVal.textContent = `${slope}°`;
    if (sunVal) sunVal.textContent = `${sun}%`;
    if (fuelVal) fuelVal.textContent = `${fuel}%`;

    // Normalized safety-aligned inputs: flatness (1=flat, 0=cliff), visibility (0..1), fuel (0..1)
    const inputs = [1 - slope / 45, sun / 100, fuel / 100];
    const hidden = wIH.map((row, idx) => {
      const bias = idx === 3 ? 1.15 : -0.75;
      const sum = row[0] * inputs[0] + row[1] * inputs[1] + row[2] * inputs[2] + bias;
      return sigmoid(sum * 2.4);
    });

    const safeRaw = wHO[0].reduce((acc, w, i) => acc + w * hidden[i], -0.45);
    const abortRaw = wHO[1].reduce((acc, w, i) => acc + w * hidden[i], 0.35);
    const eSafe = Math.exp(safeRaw * 2.1);
    const eAbort = Math.exp(abortRaw * 2.1);
    const safeProb = eSafe / (eSafe + eAbort);
    const abortProb = 1 - safeProb;

    if (pill) {
      const isSafe = safeProb >= 0.5;
      pill.classList.toggle("is-safe", isSafe);
      pill.classList.toggle("is-abort", !isSafe);
      pill.textContent = isSafe
        ? `SAFE LANDING · ${Math.round(safeProb * 100)}%`
        : `ABORT LANDING · ${Math.round(abortProb * 100)}%`;
    }
    return { inputs, hidden, outputs: [safeProb, abortProb] };
  };

  presets.forEach(btn => btn.addEventListener("click", () => {
    const type = btn.dataset.aiPreset;
    if (type === "smooth") { slopeIn.value = "5"; sunIn.value = "92"; fuelIn.value = "85"; }
    else if (type === "cliff") { slopeIn.value = "39"; sunIn.value = "65"; fuelIn.value = "70"; }
    else if (type === "lowfuel") { slopeIn.value = "22"; sunIn.value = "18"; fuelIn.value = "12"; }
    window.futureTechSfx?.("neural");
  }));

  trainBtn?.addEventListener("click", () => {
    epochs += 50;
    accuracy = Math.min(99.6, Number((accuracy + (100 - accuracy) * 0.32).toFixed(1)));
    // Slightly sharpen weights to simulate gradient descent convergence
    wIH = wIH.map(row => row.map(w => Math.max(-1.3, Math.min(1.3, w * 1.05))));
    if (epochEl) epochEl.textContent = `EPOCHS: ${epochs} · ACCURACY: ${accuracy}%`;
    window.futureTechSfx?.("holo");
    window.futureTechUnlock?.("neural");
  });

  const drawNet = () => {
    if (!document.hidden && ctx) {
      pulseOffset = (pulseOffset + 0.022) % 1;
      const { inputs, hidden, outputs } = forward();
      const w = canvas.width, h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const inPos = [[88, 70], [88, 160], [88, 250]];
      const hidPos = [[270, 52], [270, 124], [270, 196], [270, 268]];
      const outPos = [[452, 108], [452, 212]];

      // Input -> Hidden Synapses
      inPos.forEach(([x1, y1], i) => {
        hidPos.forEach(([x2, y2], j) => {
          const weight = wIH[j][i];
          const strength = Math.abs(weight) * inputs[i];
          ctx.strokeStyle = weight >= 0
            ? `rgba(56, 242, 255, ${0.15 + strength * 0.72})`
            : `rgba(255, 79, 216, ${0.15 + strength * 0.65})`;
          ctx.lineWidth = 1 + strength * 2.8;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();

          // Travelling glowing neural pulse
          if (strength > 0.25) {
            const t = (pulseOffset + (i * 0.23 + j * 0.17)) % 1;
            const px = x1 + (x2 - x1) * t;
            const py = y1 + (y2 - y1) * t;
            ctx.fillStyle = weight >= 0 ? "#7ef7ff" : "#ff8ae8";
            ctx.beginPath();
            ctx.arc(px, py, 2.8, 0, Math.PI * 2);
            ctx.fill();
          }
        });
      });

      // Hidden -> Output Synapses
      hidPos.forEach(([x1, y1], i) => {
        outPos.forEach(([x2, y2], j) => {
          const weight = wHO[j][i];
          const strength = Math.abs(weight) * hidden[i];
          ctx.strokeStyle = j === 0
            ? `rgba(90, 240, 210, ${0.14 + strength * 0.72})`
            : `rgba(255, 79, 216, ${0.14 + strength * 0.72})`;
          ctx.lineWidth = 1 + strength * 2.8;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();

          if (strength > 0.3) {
            const t = (pulseOffset + 0.4 + i * 0.19) % 1;
            ctx.fillStyle = j === 0 ? "#5af0d2" : "#ff4fd8";
            ctx.beginPath();
            ctx.arc(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, 3, 0, Math.PI * 2);
            ctx.fill();
          }
        });
      });

      // Draw Nodes
      const drawNode = (x, y, val, label, color) => {
        ctx.fillStyle = "#081028";
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(x, y, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = color;
        ctx.globalAlpha = 0.22 + val * 0.7;
        ctx.beginPath();
        ctx.arc(x, y, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;

        ctx.fillStyle = "#ffffff";
        ctx.font = "700 10px monospace";
        ctx.textAlign = "center";
        ctx.fillText(Math.round(val * 100) + "%", x, y + 3.5);

        if (label) {
          ctx.fillStyle = "#c4d6f8";
          ctx.font = "700 11px monospace";
          ctx.fillText(label, x, y + 32);
        }
      };

      const inLabels = ["FLATNESS", "SUNLIGHT", "FUEL"];
      inPos.forEach(([x, y], i) => drawNode(x, y, inputs[i], inLabels[i], "#38f2ff"));
      hidPos.forEach(([x, y], i) => drawNode(x, y, hidden[i], `H${i + 1}`, "#a78bfa"));
      drawNode(outPos[0][0], outPos[0][1], outputs[0], "SAFE LAND", "#5af0d2");
      drawNode(outPos[1][0], outPos[1][1], outputs[1], "ABORT", "#ff4fd8");
    }
    requestAnimationFrame(drawNet);
  };
  requestAnimationFrame(drawNet);
}

/* =========================================================
   V11-4: LUNAR ROVER CRATER RUN MINI-GAME
   (KEYBOARD + POINTER + HAND CONTROLS + EYE CONTROL)
   ========================================================= */
function setupRoverGame() {
  const canvas = document.querySelector("#rover-canvas");
  const overlay = document.querySelector("#rover-overlay");
  const overlayTitle = document.querySelector("#rover-overlay-title");
  const overlayCopy = document.querySelector("#rover-overlay-copy");
  const startBtn = document.querySelector("#rover-start-btn");
  const iceEl = document.querySelector("#rover-ice");
  const scoreEl = document.querySelector("#rover-score");
  const shieldEl = document.querySelector("#rover-shield");
  const bestEl = document.querySelector("#rover-best");
  const inputTag = document.querySelector("#rover-input-tag");
  const leftBtn = document.querySelector("#rover-left-btn");
  const rightBtn = document.querySelector("#rover-right-btn");
  if (!canvas || !startBtn) return;

  const ctx = canvas.getContext("2d");
  const W = canvas.width, H = canvas.height;

  let running = false;
  let score = 0;
  let ice = 0;
  let shields = 3;
  let best = 0;
  try { best = Number(localStorage.getItem("selene-rover-best") || "0"); } catch { /* ignore */ }
  if (bestEl) bestEl.textContent = String(best);

  let roverX = W / 2;
  let targetX = W / 2;
  const roverY = H - 58;
  let keys = { left: false, right: false };
  let items = [];
  let craters = Array.from({ length: 18 }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 8 + Math.random() * 24 }));
  let spawnTimer = 0;
  let flashRed = 0;

  const updateHud = () => {
    if (iceEl) iceEl.textContent = String(ice);
    if (scoreEl) scoreEl.textContent = String(score);
    if (shieldEl) shieldEl.textContent = "❤️".repeat(Math.max(0, shields)) || "💥";
    if (bestEl) bestEl.textContent = String(best);
  };

  const endGame = () => {
    running = false;
    window.futureTechSyncScore?.({ rover: score });
    if (score > best) {
      best = score;
      try { localStorage.setItem("selene-rover-best", String(best)); } catch { /* ignore */ }
    }
    updateHud();
    if (overlayTitle) overlayTitle.textContent = `Mission Run Complete · ${score} pts!`;
    if (overlayCopy) overlayCopy.innerHTML = `You collected <strong>${ice} lunar ice samples</strong> across Mare Tranquillitatis.${ice >= 5 ? " 🛰️ Lunar Pilot badge unlocked!" : " Collect 5+ ice samples to unlock the Lunar Pilot badge!"}`;
    if (startBtn) startBtn.textContent = "↻ Drive Again";
    if (overlay) overlay.hidden = false;
    window.futureTechSfx?.("wrong");
  };

  const startGame = () => {
    score = 0;
    ice = 0;
    shields = 3;
    roverX = W / 2;
    targetX = W / 2;
    items = [];
    spawnTimer = 0;
    flashRed = 0;
    running = true;
    if (overlay) overlay.hidden = true;
    updateHud();
    window.futureTechSfx?.("holo");
  };

  startBtn.addEventListener("click", startGame);

  // Keyboard steering
  window.addEventListener("keydown", e => {
    if (!running) return;
    if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") { keys.left = true; if (inputTag) inputTag.textContent = "INPUT: KEYBOARD"; }
    if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") { keys.right = true; if (inputTag) inputTag.textContent = "INPUT: KEYBOARD"; }
  });
  window.addEventListener("keyup", e => {
    if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") keys.left = false;
    if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") keys.right = false;
  });

  // Touch buttons
  const bindHold = (btn, dir) => {
    if (!btn) return;
    btn.addEventListener("pointerdown", () => { keys[dir] = true; });
    btn.addEventListener("pointerup", () => { keys[dir] = false; });
    btn.addEventListener("pointerleave", () => { keys[dir] = false; });
  };
  bindHold(leftBtn, "left");
  bindHold(rightBtn, "right");

  // Pointer / Touch drag steering
  canvas.addEventListener("pointermove", e => {
    if (!running) return;
    const r = canvas.getBoundingClientRect();
    targetX = ((e.clientX - r.left) / r.width) * W;
    if (inputTag) inputTag.textContent = "INPUT: POINTER";
  });

  // Bridge for Hand Controls & Eye Control!
  window.futureTechRoverSteer = (clientX, clientY, sourceLabel) => {
    if (!running) return;
    const r = canvas.getBoundingClientRect();
    if (clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom) {
      targetX = ((clientX - r.left) / r.width) * W;
      if (inputTag) inputTag.textContent = `INPUT: ${sourceLabel}`;
    }
  };

  const loop = () => {
    if (!document.hidden && ctx) {
      // Background Mare Tranquillitatis surface
      ctx.fillStyle = flashRed > 0 ? "#2a0c20" : "#080d22";
      ctx.fillRect(0, 0, W, H);
      if (flashRed > 0) flashRed--;

      // Scrolling lunar dust & craters
      ctx.strokeStyle = "rgba(159, 178, 216, 0.14)";
      ctx.lineWidth = 1.5;
      for (const c of craters) {
        if (running) {
          c.y += 2.6;
          if (c.y - c.r > H) { c.y = -c.r; c.x = Math.random() * W; }
        }
        ctx.beginPath();
        ctx.ellipse(c.x, c.y, c.r, c.r * 0.55, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (running) {
        if (keys.left) targetX -= 9;
        if (keys.right) targetX += 9;
        targetX = Math.max(44, Math.min(W - 44, targetX));
        roverX += (targetX - roverX) * 0.22;

        spawnTimer++;
        const spawnRate = Math.max(22, 42 - Math.floor(score / 80));
        if (spawnTimer >= spawnRate) {
          spawnTimer = 0;
          const isIce = Math.random() < 0.56;
          items.push({
            x: 42 + Math.random() * (W - 84),
            y: -24,
            speed: 3.4 + Math.random() * 2.4 + Math.min(3.5, score * 0.008),
            kind: isIce ? "ice" : "rock",
            r: isIce ? 16 : 20
          });
        }

        for (let i = items.length - 1; i >= 0; i--) {
          const it = items[i];
          it.y += it.speed;
          const dist = Math.hypot(it.x - roverX, it.y - roverY);
          if (dist < it.r + 24) {
            if (it.kind === "ice") {
              ice++;
              score += 25;
              window.futureTechSfx?.("correct");
              if (ice >= 5) window.futureTechUnlock?.("lunar");
            } else {
              shields--;
              flashRed = 10;
              window.futureTechSfx?.("wrong");
              if (shields <= 0) {
                items.splice(i, 1);
                endGame();
                break;
              }
            }
            items.splice(i, 1);
            updateHud();
            continue;
          }
          if (it.y > H + 30) items.splice(i, 1);
        }
      }

      // Draw ice samples & rocks
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const it of items) {
        if (it.kind === "ice") {
          ctx.fillStyle = "rgba(56, 242, 255, 0.24)";
          ctx.beginPath();
          ctx.arc(it.x, it.y, 18, 0, Math.PI * 2);
          ctx.fill();
          ctx.font = "22px sans-serif";
          ctx.fillText("❄️", it.x, it.y);
        } else {
          ctx.fillStyle = "rgba(255, 79, 216, 0.2)";
          ctx.beginPath();
          ctx.arc(it.x, it.y, 21, 0, Math.PI * 2);
          ctx.fill();
          ctx.font = "24px sans-serif";
          ctx.fillText("☄️", it.x, it.y);
        }
      }

      // Draw SELENE Rover
      ctx.save();
      ctx.translate(roverX, roverY);
      // Wheels
      ctx.fillStyle = "#1f2b4d";
      ctx.fillRect(-26, -16, 8, 14);
      ctx.fillRect(18, -16, 8, 14);
      ctx.fillRect(-26, 6, 8, 14);
      ctx.fillRect(18, 6, 8, 14);
      // Chassis
      ctx.fillStyle = "#e8f4ff";
      ctx.strokeStyle = "#38f2ff";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(-20, -22, 40, 44, 10);
      ctx.fill();
      ctx.stroke();
      // Solar wings & headlight beam
      ctx.fillStyle = "rgba(56, 242, 255, 0.16)";
      ctx.beginPath();
      ctx.moveTo(-14, -22);
      ctx.lineTo(-42, -88);
      ctx.lineTo(42, -88);
      ctx.lineTo(14, -22);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#38f2ff";
      ctx.beginPath();
      ctx.arc(0, -6, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

/* =========================================================
   V11-5: BINARY & QUANTUM CIPHER LAB
   ========================================================= */
function setupCipherLab() {
  const input = document.querySelector("#cipher-input");
  const modeSel = document.querySelector("#cipher-mode");
  const copyBtn = document.querySelector("#cipher-copy-btn");
  const ledStrip = document.querySelector("#cipher-led-strip");
  const binOut = document.querySelector("#cipher-binary-out");
  const asciiOut = document.querySelector("#cipher-ascii-out");
  const encOut = document.querySelector("#cipher-enc-out");
  const encLabel = document.querySelector("#cipher-enc-label");
  if (!input || !ledStrip || !binOut) return;

  let bitEls = [];
  let pulseIdx = 0;

  const encode = () => {
    const text = input.value || " ";
    const chars = [...text];
    const bins = chars.map(ch => ch.charCodeAt(0).toString(2).padStart(8, "0"));
    const asciis = chars.map(ch => ch.charCodeAt(0));

    binOut.textContent = bins.join(" ");
    asciiOut.textContent = asciis.join(" · ");

    const mode = modeSel?.value || "xor";
    let packet = "";
    if (mode === "xor") {
      if (encLabel) encLabel.textContent = "QUANTUM XOR PACKET (KEY 0x5A)";
      packet = asciis.map(n => "0x" + (n ^ 0x5A).toString(16).toUpperCase().padStart(2, "0")).join(" ");
    } else if (mode === "caesar") {
      if (encLabel) encLabel.textContent = "CAESAR CIPHER (+3 SHIFT)";
      packet = chars.map(ch => {
        const code = ch.charCodeAt(0);
        if (code >= 65 && code <= 90) return String.fromCharCode(((code - 65 + 3) % 26) + 65);
        if (code >= 97 && code <= 122) return String.fromCharCode(((code - 97 + 3) % 26) + 97);
        return ch;
      }).join("");
    } else {
      if (encLabel) encLabel.textContent = "BASE64 DEEP-SPACE FRAME";
      try { packet = `SLN::${btoa(unescape(encodeURIComponent(text)))}::END`; }
      catch { packet = `SLN::${text}::END`; }
    }
    if (encOut) encOut.textContent = packet;

    // Build flashing LED bits (cap at 64 bits for clean layout)
    const flatBits = bins.join("").slice(0, 64).split("");
    bitEls = flatBits.map(b => {
      const span = document.createElement("span");
      span.className = `cipher-bit${b === "1" ? " is-one" : ""}`;
      span.textContent = b;
      return span;
    });
    ledStrip.replaceChildren(...bitEls);
  };

  input.addEventListener("input", encode);
  modeSel?.addEventListener("change", () => { encode(); window.futureTechSfx?.("neural"); });

  copyBtn?.addEventListener("click", async () => {
    const val = encOut?.textContent || "";
    try { await navigator.clipboard.writeText(val); copyBtn.textContent = "✅ Copied!"; }
    catch { copyBtn.textContent = "Packet Ready"; }
    window.futureTechSfx?.("holo");
    window.setTimeout(() => { copyBtn.textContent = "📋 Copy Packet"; }, 1800);
  });

  // Animated travelling pulse across LED bits
  window.setInterval(() => {
    if (!bitEls.length || document.hidden) return;
    bitEls.forEach(el => el.classList.remove("is-pulse"));
    bitEls[pulseIdx % bitEls.length]?.classList.add("is-pulse");
    pulseIdx++;
  }, 140);

  encode();
}

/* =========================================================
   V11-6: DEEP-SPACE LASER COMMS SIMULATOR
   ========================================================= */
function setupLaserComms() {
  const canvas = document.querySelector("#laser-canvas");
  const targetBtns = [...document.querySelectorAll(".laser-target-btn")];
  const form = document.querySelector("#laser-form");
  const msgIn = document.querySelector("#laser-msg");
  const hazardBtn = document.querySelector("#laser-hazard-btn");
  const logEl = document.querySelector("#laser-log");
  if (!canvas || !form) return;

  const ctx = canvas.getContext("2d");
  const planets = {
    moon: { name: "Moon", km: "384,400 km", realDelay: "1.3 seconds", simMs: 1300, color: "#cbd5e1", r: 22, aiNote: "Even a 2.6s round-trip delay can matter during high-speed lunar descent." },
    mars: { name: "Mars", km: "225,000,000 km", realDelay: "12.5 minutes", simMs: 4200, color: "#f97316", r: 26, aiNote: "With a 25-minute round trip, Mars landers MUST use onboard AI—Earth cannot steer them live!" },
    jupiter: { name: "Jupiter", km: "714,000,000 km", realDelay: "40 minutes", simMs: 6800, color: "#fbbf24", r: 36, aiNote: "An 80-minute round trip means Jupiter probes rely completely on autonomous AI navigation!" }
  };

  let dest = "moon";
  let pulses = [];
  let aiReflexFlash = 0;

  targetBtns.forEach(btn => btn.addEventListener("click", () => {
    dest = btn.dataset.planet || "moon";
    targetBtns.forEach(b => {
      const act = b === btn;
      b.classList.toggle("is-active", act);
      b.setAttribute("aria-pressed", String(act));
    });
    const p = planets[dest];
    if (logEl) logEl.innerHTML = `Optical telescope locked on <strong>${p.name} (${p.km} · ${p.realDelay} one-way)</strong>. ${p.aiNote}`;
    window.futureTechSfx?.("neural");
  }));

  const firePulse = (text, dir = 1) => {
    const p = planets[dest];
    pulses.push({ text, dir, start: performance.now(), dur: p.simMs, destName: p.name, realDelay: p.realDelay });
    window.futureTechSfx?.("warp");
    window.futureTechUnlock?.("neural");
  };

  form.addEventListener("submit", e => {
    e.preventDefault();
    const msg = msgIn?.value.trim() || "Status Check";
    const p = planets[dest];
    if (logEl) logEl.innerHTML = `📡 Firing optical laser packet <strong>"${msg}"</strong> toward ${p.name} (real light delay: ${p.realDelay})…`;
    firePulse(msg, 1);
  });

  hazardBtn?.addEventListener("click", () => {
    const p = planets[dest];
    aiReflexFlash = 90;
    window.futureTechSfx?.("holo");
    if (logEl) {
      logEl.innerHTML = `⚠️ <strong>Sudden Boulder Detected on ${p.name}!</strong> Onboard AI dodged in <strong>0.02 seconds</strong> — Earth wouldn't even SEE the alert for <strong>${p.realDelay}</strong>!`;
    }
    firePulse("HAZARD ALERT (DODGED BY AI)", -1);
  });

  const draw = now => {
    if (!document.hidden && ctx) {
      const w = canvas.width, h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Subtle star background
      ctx.fillStyle = "rgba(255,255,255,0.45)";
      for (let i = 0; i < 36; i++) {
        ctx.fillRect((i * 97) % w, (i * 53) % h, 1.5, 1.5);
      }

      const ex = 110, ey = h / 2;
      const px = w - 120, py = h / 2;
      const pInfo = planets[dest];

      // Guide laser beam line
      ctx.strokeStyle = "rgba(56, 242, 255, 0.2)";
      ctx.setLineDash([6, 8]);
      ctx.beginPath();
      ctx.moveTo(ex + 34, ey);
      ctx.lineTo(px - pInfo.r - 12, py);
      ctx.stroke();
      ctx.setLineDash([]);

      // Earth
      const eg = ctx.createRadialGradient(ex - 8, ey - 8, 5, ex, ey, 32);
      eg.addColorStop(0, "#9fd8ff");
      eg.addColorStop(0.55, "#2b7be9");
      eg.addColorStop(1, "#0b2254");
      ctx.fillStyle = eg;
      ctx.beginPath();
      ctx.arc(ex, ey, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#9fd8ff";
      ctx.font = "700 12px monospace";
      ctx.textAlign = "center";
      ctx.fillText("EARTH", ex, ey + 52);

      // Target Planet
      ctx.fillStyle = pInfo.color;
      ctx.beginPath();
      ctx.arc(px, py, pInfo.r, 0, Math.PI * 2);
      ctx.fill();
      if (aiReflexFlash > 0) {
        aiReflexFlash--;
        ctx.strokeStyle = "#5af0d2";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(px, py, pInfo.r + 14 + Math.sin(aiReflexFlash * 0.3) * 4, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "#5af0d2";
        ctx.fillText("🤖 AI DODGED (0.02s)", px, py - pInfo.r - 20);
      }
      ctx.fillStyle = "#e6f0ff";
      ctx.fillText(pInfo.name.toUpperCase(), px, py + pInfo.r + 22);

      // Distance Label
      ctx.fillStyle = "#7ef7ff";
      ctx.font = "600 12px monospace";
      ctx.fillText(`${pInfo.km} · ONE-WAY LIGHT TIME: ${pInfo.realDelay}`, w / 2, 30);

      // Active Optical Laser Packets
      for (let i = pulses.length - 1; i >= 0; i--) {
        const pl = pulses[i];
        const t = Math.min(1, (now - pl.start) / pl.dur);
        const lx = pl.dir === 1 ? (ex + 32) + (px - pInfo.r - ex - 38) * t : (px - pInfo.r - 6) - (px - pInfo.r - ex - 38) * t;
        ctx.strokeStyle = pl.dir === 1 ? "#38f2ff" : "#ff4fd8";
        ctx.lineWidth = 5;
        ctx.shadowColor = ctx.strokeStyle;
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.moveTo(lx - pl.dir * 34, ey);
        ctx.lineTo(lx, ey);
        ctx.stroke();
        ctx.shadowBlur = 0;

        if (t >= 1) {
          if (pl.dir === 1 && logEl) {
            logEl.innerHTML = `✅ Packet <strong>"${pl.text}"</strong> arrived at <strong>${pl.destName}</strong> after ${pl.realDelay} light-speed delay!`;
            window.futureTechSfx?.("correct");
          }
          pulses.splice(i, 1);
        }
      }
    }
    requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
}

/* =========================================================
   V11-7: SMART-CITY CLEAN ENERGY GRID (24-HOUR SIMULATOR)
   ========================================================= */
function setupEnergyGrid() {
  const canvas = document.querySelector("#energy-canvas");
  const solarIn = document.querySelector("#eg-solar");
  const windIn = document.querySelector("#eg-wind");
  const battIn = document.querySelector("#eg-batt-cap");
  const solarVal = document.querySelector("#eg-solar-val");
  const windVal = document.querySelector("#eg-wind-val");
  const battVal = document.querySelector("#eg-batt-val");
  const skyIcon = document.querySelector("#eg-sky-icon");
  const hourEl = document.querySelector("#eg-hour");
  const phaseEl = document.querySelector("#eg-phase");
  const supEl = document.querySelector("#eg-supply");
  const demEl = document.querySelector("#eg-demand");
  const batPctEl = document.querySelector("#eg-battery");
  const badgeEl = document.querySelector("#eg-status-badge");
  const aiBtn = document.querySelector("#eg-ai-balance");
  const pauseBtn = document.querySelector("#eg-pause-btn");
  const tipEl = document.querySelector("#eg-tip");
  if (!canvas || !solarIn || !windIn || !battIn) return;

  const ctx = canvas.getContext("2d");
  let hour = 10.0;
  let batteryPct = 70;
  let paused = false;
  let aiAuto = false;
  let bladeAngle = 0;

  aiBtn?.addEventListener("click", () => {
    aiAuto = !aiAuto;
    aiBtn.setAttribute("aria-pressed", String(aiAuto));
    aiBtn.textContent = aiAuto ? "🤖 AI Auto-Balance: On" : "🤖 AI Auto-Balance: Off";
    window.futureTechSfx?.("neural");
  });
  pauseBtn?.addEventListener("click", () => {
    paused = !paused;
    pauseBtn.setAttribute("aria-pressed", String(paused));
    pauseBtn.textContent = paused ? "▶ Resume Clock" : "⏸ Pause Clock";
  });

  const step = () => {
    if (!document.hidden && ctx) {
      if (!paused) {
        hour = (hour + 0.035) % 24;
        bladeAngle += 0.08;
      }

      // Daylight curve (peaks at 13:00, 0 at night)
      const sunFactor = Math.max(0, Math.sin(((hour - 6) / 12) * Math.PI));
      const windFactor = 0.45 + 0.4 * Math.sin(hour * 0.55 + 1.2) + 0.15;
      // City demand peaks in morning (9h) and evening (19h)
      const demand = Math.round(58 + 34 * Math.exp(-Math.pow(hour - 19, 2) / 14) + 20 * Math.exp(-Math.pow(hour - 9, 2) / 10));

      if (aiAuto) {
        solarIn.value = String(Math.round(sunFactor > 0.15 ? 110 : 40));
        windIn.value = String(Math.round(sunFactor < 0.25 ? 125 : 65));
        battIn.value = String(Math.round(sunFactor < 0.2 ? 95 : 40));
      }

      const solarCap = Number(solarIn.value);
      const windCap = Number(windIn.value);
      const battDispatch = Number(battIn.value);
      if (solarVal) solarVal.textContent = `${solarCap} MW`;
      if (windVal) windVal.textContent = `${windCap} MW`;
      if (battVal) battVal.textContent = `${battDispatch} MW`;

      const solarOut = solarCap * sunFactor;
      const windOut = windCap * windFactor;
      const cleanRaw = solarOut + windOut;

      let battContrib = 0;
      if (cleanRaw >= demand) {
        batteryPct = Math.min(100, batteryPct + (cleanRaw - demand) * 0.008);
      } else if (batteryPct > 1) {
        battContrib = Math.min(battDispatch, demand - cleanRaw);
        batteryPct = Math.max(0, batteryPct - battContrib * 0.012);
      }

      const totalSupply = Math.round(cleanRaw + battContrib);
      const blackout = totalSupply < demand - 2;

      const hh = Math.floor(hour);
      const mm = Math.floor((hour - hh) * 60);
      if (hourEl) hourEl.textContent = `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
      if (skyIcon) skyIcon.textContent = sunFactor > 0.15 ? "☀️" : "🌙";
      if (phaseEl) phaseEl.textContent = sunFactor > 0.65 ? "MIDDAY SOLAR" : sunFactor > 0.15 ? "DAWN / DUSK" : "NIGHT LOAD";
      if (supEl) supEl.textContent = `${totalSupply} MW`;
      if (demEl) demEl.textContent = `${demand} MW`;
      if (batPctEl) batPctEl.textContent = `${Math.round(batteryPct)}%`;

      if (badgeEl) {
        badgeEl.classList.toggle("is-stable", !blackout);
        badgeEl.classList.toggle("is-blackout", blackout);
        badgeEl.textContent = blackout ? "⚠️ BLACKOUT RISK" : "GRID STABLE";
      }
      if (tipEl) {
        tipEl.textContent = blackout
          ? "⚠️ Demand exceeds supply! Boost Wind Turbines, Smart Battery Dispatch, or enable AI Auto-Balance."
          : sunFactor < 0.15
            ? "🌙 Nighttime: Solar is offline—Wind Turbines and stored Smart Battery power are keeping Neo-City lit!"
            : "☀️ Daytime: Solar panels are powering the city and charging the Smart Battery reserve.";
      }

      // Draw Live 24-Hour Smart City Skyline
      const w = canvas.width, h = canvas.height;
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
      const rSky = Math.round(8 + sunFactor * 26);
      const gSky = Math.round(14 + sunFactor * 52);
      const bSky = Math.round(38 + sunFactor * 88);
      skyGrad.addColorStop(0, `rgb(${rSky},${gSky},${bSky})`);
      skyGrad.addColorStop(1, "#070d24");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // Sun / Moon arc
      const orbX = (hour / 24) * w;
      const orbY = 125 - Math.sin(((hour - 6) / 12) * Math.PI) * 85;
      ctx.fillStyle = sunFactor > 0.1 ? "#fbbf24" : "#dbeafe";
      ctx.beginPath();
      ctx.arc(orbX, Math.max(24, Math.min(140, orbY)), 16, 0, Math.PI * 2);
      ctx.fill();

      // City buildings
      const bldgs = [[40, 145, 52, 115], [105, 115, 62, 145], [180, 155, 48, 105], [240, 102, 68, 158], [322, 138, 56, 122]];
      bldgs.forEach(([bx, by, bw, bh]) => {
        ctx.fillStyle = "#101b3f";
        ctx.strokeStyle = blackout ? "rgba(244,63,94,0.45)" : "rgba(56,242,255,0.4)";
        ctx.lineWidth = 1.5;
        ctx.fillRect(bx, by, bw, bh);
        ctx.strokeRect(bx, by, bw, bh);

        // Glowing windows (dim during blackout)
        ctx.fillStyle = blackout ? "rgba(255,255,255,0.08)" : "#38f2ff";
        for (let wy = by + 12; wy < h - 18; wy += 18) {
          for (let wx = bx + 10; wx < bx + bw - 12; wx += 16) {
            ctx.fillRect(wx, wy, 7, 9);
          }
        }
      });

      // Animated Wind Turbine on right side
      const tx = 458, ty = 152;
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(tx, h);
      ctx.stroke();

      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(bladeAngle * (0.4 + windCap / 120));
      ctx.strokeStyle = "#5af0d2";
      ctx.lineWidth = 3;
      for (let k = 0; k < 3; k++) {
        ctx.rotate((Math.PI * 2) / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -34);
        ctx.stroke();
      }
      ctx.restore();
    }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* =========================================================
   V11-8: MIC-REACTIVE NEURAL AUDIO ORB (STAGE VISUALIZER)
   ========================================================= */
function setupAudioOrb() {
  const fab = document.querySelector("#audio-orb-fab");
  const fabLabel = document.querySelector("#orb-fab-label");
  const panel = document.querySelector("#audio-orb-panel");
  const closeBtn = document.querySelector("#orb-close-btn");
  const micBtn = document.querySelector("#orb-mic-btn");
  const demoBtn = document.querySelector("#orb-demo-btn");
  const canvas = document.querySelector("#audio-orb-canvas");
  const statusEl = document.querySelector("#orb-status");
  if (!fab || !panel || !canvas) return;

  const ctx = canvas.getContext("2d");
  let mode = "idle"; // "idle" | "mic" | "demo"
  let stream = null;
  let audioCtx = null;
  let analyser = null;
  let dataArr = null;
  let phase = 0;

  const stopAudio = () => {
    mode = "idle";
    stream?.getTracks().forEach(t => t.stop());
    stream = null;
    if (audioCtx) { try { audioCtx.close(); } catch { /* ignore */ } audioCtx = null; }
    analyser = null;
    fab.classList.remove("is-live");
    if (fabLabel) fabLabel.textContent = "Audio Orb";
    if (micBtn) micBtn.textContent = "🎤 Live Mic";
    demoBtn?.setAttribute("aria-pressed", "false");
    if (statusEl) statusEl.textContent = "Visualizer idle. Tap Live Mic or Stage Pulse!";
  };

  fab.addEventListener("click", () => {
    const open = panel.hidden;
    panel.hidden = !open;
    fab.setAttribute("aria-expanded", String(open));
  });
  closeBtn?.addEventListener("click", () => {
    stopAudio();
    panel.hidden = true;
    fab.setAttribute("aria-expanded", "false");
  });

  demoBtn?.addEventListener("click", () => {
    if (mode === "demo") { stopAudio(); return; }
    stopAudio();
    mode = "demo";
    fab.classList.add("is-live");
    if (fabLabel) fabLabel.textContent = "Orb Pulsing";
    demoBtn.setAttribute("aria-pressed", "true");
    if (statusEl) statusEl.textContent = "✨ Stage Pulse active — glowing harmonic wave running!";
  });

  micBtn?.addEventListener("click", async () => {
    if (mode === "mic") { stopAudio(); return; }
    stopAudio();
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("no-mic");
      stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioCtx();
      const src = audioCtx.createMediaStreamSource(stream);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 128;
      src.connect(analyser);
      dataArr = new Uint8Array(analyser.frequencyBinCount);
      mode = "mic";
      fab.classList.add("is-live");
      if (fabLabel) fabLabel.textContent = "Orb Live 🎤";
      micBtn.textContent = "⏹ Stop Mic";
      if (statusEl) statusEl.textContent = "🎤 Live Mic locked! Speak on stage to pulse the Neural Audio Orb.";
    } catch {
      stopAudio();
      if (statusEl) statusEl.textContent = "Mic unavailable or blocked — tap Stage Pulse instead!";
    }
  });

  const drawOrb = () => {
    if (!panel.hidden && !document.hidden && ctx) {
      phase += 0.05;
      const w = canvas.width, h = canvas.height;
      const cx = w / 2, cy = h / 2;
      ctx.clearRect(0, 0, w, h);

      let avgEnergy = 0.14;
      const bars = 40;
      const levels = new Array(bars).fill(0);

      if (mode === "mic" && analyser && dataArr) {
        analyser.getByteFrequencyData(dataArr);
        let sum = 0;
        for (let i = 0; i < bars; i++) {
          const val = (dataArr[i] || 0) / 255;
          levels[i] = val;
          sum += val;
        }
        avgEnergy = Math.max(0.12, sum / bars);
      } else if (mode === "demo") {
        let sum = 0;
        for (let i = 0; i < bars; i++) {
          const val = 0.32 + 0.32 * Math.sin(phase * 2.1 + i * 0.45) + 0.22 * Math.cos(phase * 3.3 - i * 0.25);
          levels[i] = Math.max(0.08, Math.min(1, val));
          sum += levels[i];
        }
        avgEnergy = sum / bars;
      } else {
        for (let i = 0; i < bars; i++) {
          levels[i] = 0.08 + 0.04 * Math.sin(phase + i * 0.3);
        }
      }

      // Outer frequency spectrum bars radiating around orb
      const baseR = 46 + avgEnergy * 18;
      for (let i = 0; i < bars; i++) {
        const angle = (i / bars) * Math.PI * 2 + phase * 0.18;
        const len = 8 + levels[i] * 42;
        const x1 = cx + Math.cos(angle) * baseR;
        const y1 = cy + Math.sin(angle) * baseR;
        const x2 = cx + Math.cos(angle) * (baseR + len);
        const y2 = cy + Math.sin(angle) * (baseR + len);
        ctx.strokeStyle = i % 2 === 0 ? "#38f2ff" : "#ff4fd8";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }

      // Glowing core orb
      const grad = ctx.createRadialGradient(cx - 10, cy - 10, 4, cx, cy, baseR);
      grad.addColorStop(0, "#ffffff");
      grad.addColorStop(0.45, "#38f2ff");
      grad.addColorStop(0.85, "#9b6dff");
      grad.addColorStop(1, "rgba(255, 79, 216, 0.25)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, baseR - 2, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(drawOrb);
  };
  requestAnimationFrame(drawOrb);
}


/* =========================================================
   V12-1: INTERACTIVE 3D BASE TRANQUILLITY DIORAMA (THREE.JS)
   ========================================================= */
async function setupBaseDiorama(reducedMotion) {
  const viewport = document.querySelector("#diorama-viewport");
  const canvas = document.querySelector("#diorama-canvas");
  const fallback = document.querySelector("#diorama-fallback");
  const modBtns = [...document.querySelectorAll(".diorama-mod-btn")];
  const kickerEl = document.querySelector("#diorama-mod-kicker");
  const titleEl = document.querySelector("#diorama-mod-title");
  const descEl = document.querySelector("#diorama-mod-desc");
  const pressEl = document.querySelector("#dio-press");
  const oxyEl = document.querySelector("#dio-oxy");
  const shieldEl = document.querySelector("#dio-shield");
  const tempEl = document.querySelector("#dio-temp");
  const factEl = document.querySelector("#diorama-mod-fact");
  if (!viewport || !canvas) return;

  const modules = {
    habitat: {
      kicker: "MODULE 01 // HABITAT CORE",
      title: "3D-Printed Regolith Habitat",
      desc: "Autonomous builder rovers sinter lunar soil into a 1.8-meter-thick radiation and micrometeorite shell over an inflatable crew core.",
      press: "101.3 kPa", oxy: "21.0% O₂", shield: "98.7% RAD BLOCK", temp: "+21.5 °C",
      fact: "💡 <strong>2026 Tech Highlight:</strong> Combining lunar regolith with recycled cellulose aerogels dramatically cuts heat loss during the freezing 14-day lunar night."
    },
    hydro: {
      kicker: "MODULE 02 // BIO-REGENERATIVE LIFE SUPPORT",
      title: "Hydroponic Bio-Dome Bay",
      desc: "Closed-loop LED vertical farms recycle 98% of crew water while generating fresh oxygen, dwarf wheat, and leafy greens on the Moon.",
      press: "100.8 kPa", oxy: "22.4% O₂", shield: "96.2% RAD BLOCK", temp: "+23.0 °C",
      fact: "🌱 <strong>Closed-Loop Ecology:</strong> Micro-sensors tune red/blue LED wavelengths per plant to boost harvest yield using 45% less power."
    },
    vsat: {
      kicker: "MODULE 03 // VERTICAL SOLAR ARRAY (VSAT)",
      title: "20-Meter Solar Mast & Fuel Cell",
      desc: "Tall vertical solar arrays track the low polar sun continuously and store surplus energy in regenerative hydrogen fuel cells.",
      press: "VACUUM", oxy: "H₂ / O₂ STORE", shield: "EDS DUST SHIELD", temp: "-42.0 °C",
      fact: "☀️ <strong>Polar Advantage:</strong> Near the lunar South Pole, 20-meter masts capture nearly continuous sunlight above low crater rims."
    },
    pad: {
      kicker: "MODULE 04 // SINTERED LANDING ZONE",
      title: "Blast-Shielded Lunar Lander Pad",
      desc: "Microwave-sintered regolith tiles prevent rocket exhaust plumes from blasting high-speed lunar gravel into nearby habitat domes.",
      press: "VACUUM", oxy: "CRYO-PROPELLANT", shield: "PLUME BERM", temp: "-18.4 °C",
      fact: "🚀 <strong>ISRU Propellant:</strong> Extracted polar water ice is split into liquid hydrogen and liquid oxygen to refuel lunar ascent craft."
    }
  };

  let highlightMesh = () => {};

  modBtns.forEach(btn => btn.addEventListener("click", () => {
    const id = btn.dataset.mod || "habitat";
    const info = modules[id];
    if (!info) return;
    modBtns.forEach(b => {
      const act = b === btn;
      b.classList.toggle("is-active", act);
      b.setAttribute("aria-pressed", String(act));
    });
    if (kickerEl) kickerEl.textContent = info.kicker;
    if (titleEl) titleEl.textContent = info.title;
    if (descEl) descEl.textContent = info.desc;
    if (pressEl) pressEl.textContent = info.press;
    if (oxyEl) oxyEl.textContent = info.oxy;
    if (shieldEl) shieldEl.textContent = info.shield;
    if (tempEl) tempEl.textContent = info.temp;
    if (factEl) factEl.innerHTML = info.fact;
    highlightMesh(id);
    window.futureTechSfx?.("neural");
  }));

  try {
    const THREE = await import("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js");
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 60);
    camera.position.set(0, 3.8, 7.6);
    camera.lookAt(0, 0.5, 0);

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.3));
    renderer.setClearColor(0x000000, 0);

    scene.add(new THREE.HemisphereLight(0xc8e7ff, 0x101730, 1.8));
    const dirLight = new THREE.DirectionalLight(0xffffff, 2.2);
    dirLight.position.set(5, 8, 4);
    scene.add(dirLight);

    const outpost = new THREE.Group();
    scene.add(outpost);

    // Lunar terrain disc
    const ground = new THREE.Mesh(
      new THREE.CylinderGeometry(3.5, 3.7, 0.25, 48),
      new THREE.MeshStandardMaterial({ color: 0x262d3d, roughness: 0.9 })
    );
    ground.position.y = -0.12;
    outpost.add(ground);

    // 1. Main Regolith Habitat Dome
    const habMat = new THREE.MeshStandardMaterial({ color: 0x5c7299, emissive: 0x38f2ff, emissiveIntensity: 0.35, roughness: 0.5 });
    const habitat = new THREE.Mesh(new THREE.SphereGeometry(1.15, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2), habMat);
    habitat.position.set(-0.5, 0, 0.2);
    const habRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.17, 0.04, 8, 48),
      new THREE.MeshBasicMaterial({ color: 0x38f2ff })
    );
    habRing.rotation.x = Math.PI / 2;
    habRing.position.set(-0.5, 0.03, 0.2);
    outpost.add(habitat, habRing);

    // 2. Hydroponic Bio-Dome + Connecting Tunnel
    const hydroMat = new THREE.MeshStandardMaterial({ color: 0x28a382, emissive: 0x5af0d2, emissiveIntensity: 0.12, transparent: true, opacity: 0.85 });
    const hydro = new THREE.Mesh(new THREE.SphereGeometry(0.75, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), hydroMat);
    hydro.position.set(1.25, 0, 0.45);
    const tunnel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.85, 16),
      new THREE.MeshStandardMaterial({ color: 0x93a7d1 })
    );
    tunnel.rotation.z = Math.PI / 2;
    tunnel.position.set(0.55, 0.24, 0.35);
    outpost.add(hydro, tunnel);

    // 3. Vertical Solar Array Mast (VSAT)
    const vsatGroup = new THREE.Group();
    vsatGroup.position.set(-2.1, 0, -1.1);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 2.3, 12), new THREE.MeshStandardMaterial({ color: 0xdbeafe }));
    mast.position.y = 1.15;
    const panelMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, emissive: 0xfbbf24, emissiveIntensity: 0.12, metalness: 0.6, roughness: 0.25 });
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.5, 0.05), panelMat);
    panel.position.y = 1.45;
    vsatGroup.add(mast, panel);
    outpost.add(vsatGroup);

    // 4. Sintered Landing Pad + SELENE Lander
    const padGroup = new THREE.Group();
    padGroup.position.set(1.45, 0.02, -1.45);
    const padDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.0, 0.06, 32), new THREE.MeshStandardMaterial({ color: 0x3b4254 }));
    const padRing = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.03, 8, 36), new THREE.MeshBasicMaterial({ color: 0xff4fd8 }));
    padRing.rotation.x = Math.PI / 2;
    padRing.position.y = 0.04;
    const landerMat = new THREE.MeshStandardMaterial({ color: 0xe8f4ff, emissive: 0xff4fd8, emissiveIntensity: 0.1 });
    const lander = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.78, 16), landerMat);
    lander.position.y = 0.48;
    padGroup.add(padDisc, padRing, lander);
    outpost.add(padGroup);

    const matMap = { habitat: habMat, hydro: hydroMat, vsat: panelMat, pad: landerMat };
    highlightMesh = id => {
      Object.entries(matMap).forEach(([key, mat]) => {
        mat.emissiveIntensity = key === id ? 0.52 : 0.08;
      });
      renderer.render(scene, camera);
    };

    let dragging = false, px = 0, visible = false;
    const resize = () => {
      const r = viewport.getBoundingClientRect();
      if (!r.width || !r.height) return;
      renderer.setSize(r.width, r.height, false);
      camera.aspect = r.width / r.height;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    };

    canvas.addEventListener("pointerdown", e => { dragging = true; px = e.clientX; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener("pointermove", e => {
      if (!dragging) return;
      outpost.rotation.y += (e.clientX - px) * 0.012;
      px = e.clientX;
      if (reducedMotion) renderer.render(scene, camera);
    });
    const endDrag = () => { dragging = false; };
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);

    const animate = () => {
      if (!visible) return;
      if (!document.hidden && !document.body.classList.contains("hand-tracking-active")) {
        if (!dragging) outpost.rotation.y += 0.004;
        panel.rotation.y += 0.008;
        renderer.render(scene, camera);
      }
      requestAnimationFrame(animate);
    };

    if ("ResizeObserver" in window) new ResizeObserver(resize).observe(viewport);
    else window.addEventListener("resize", resize);
    resize();

    if ("IntersectionObserver" in window && !reducedMotion) {
      new IntersectionObserver(entries => {
        const was = visible;
        visible = entries[0].isIntersecting;
        if (visible && !was) animate();
      }, { threshold: 0.05 }).observe(viewport);
    } else if (!reducedMotion) {
      visible = true;
      animate();
    }
  } catch {
    canvas.hidden = true;
    if (fallback) fallback.hidden = false;
  }
}

/* =========================================================
   V12-2: ELECTRODYNAMIC MOON-DUST SHIELD (EDS)
   ========================================================= */
function setupDustShield() {
  const canvas = document.querySelector("#dust-canvas");
  const effEl = document.querySelector("#dust-eff");
  const loadEl = document.querySelector("#dust-load");
  const stateEl = document.querySelector("#dust-grid-state");
  const pulseBtn = document.querySelector("#dust-pulse-btn");
  const stormBtn = document.querySelector("#dust-storm-btn");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const W = canvas.width, H = canvas.height;
  const TOTAL_GRAINS = 190;

  let grains = [];
  let waveX = -1;
  let pulsing = false;

  const seedDust = (count = 135) => {
    for (let i = 0; i < count && grains.length < TOTAL_GRAINS; i++) {
      grains.push({
        x: 65 + Math.random() * (W - 130),
        y: 38 + Math.random() * (H - 76),
        r: 2 + Math.random() * 3.5,
        vx: 0,
        vy: 0,
        lifted: false
      });
    }
  };
  seedDust(135);

  const updateReadouts = () => {
    const settled = grains.filter(g => !g.lifted).length;
    const dustPct = Math.min(100, Math.round((settled / TOTAL_GRAINS) * 100));
    const effPct = Math.max(12, 100 - dustPct);
    if (effEl) effEl.textContent = `${effPct}%`;
    if (loadEl) loadEl.textContent = `${dustPct}%`;
    if (stateEl) stateEl.textContent = pulsing ? "⚡ TRAVELING WAVE ACTIVE" : dustPct < 15 ? "CLEAN · OPTIMAL" : "STANDBY";
  };

  const triggerPulse = () => {
    pulsing = true;
    waveX = 40;
    window.futureTechSfx?.("holo");
    window.futureTechUnlock?.("power");
    updateReadouts();
  };

  const clearNearPoint = (lx, ly, radius = 64) => {
    let cleared = 0;
    for (const g of grains) {
      if (!g.lifted && Math.hypot(g.x - lx, g.y - ly) < radius) {
        g.lifted = true;
        g.vx = (Math.random() - 0.5) * 6;
        g.vy = -3.5 - Math.random() * 4;
        cleared++;
      }
    }
    if (cleared > 0) {
      window.futureTechUnlock?.("power");
      updateReadouts();
    }
  };

  pulseBtn?.addEventListener("click", triggerPulse);
  stormBtn?.addEventListener("click", () => {
    seedDust(110);
    window.futureTechSfx?.("wrong");
    updateReadouts();
  });

  canvas.addEventListener("pointermove", e => {
    if (e.buttons === 1 || e.pointerType === "mouse") {
      const r = canvas.getBoundingClientRect();
      clearNearPoint(((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H, 54);
    }
  });
  canvas.addEventListener("pointerdown", e => {
    const r = canvas.getBoundingClientRect();
    clearNearPoint(((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H, 72);
  });

  // Hand Controls wave bridge!
  window.futureTechDustSweep = (clientX, clientY) => {
    const r = canvas.getBoundingClientRect();
    if (clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom) {
      clearNearPoint(((clientX - r.left) / r.width) * W, ((clientY - r.top) / r.height) * H, 78);
    }
  };

  const draw = () => {
    if (!document.hidden && ctx) {
      ctx.clearRect(0, 0, W, H);

      // Photovoltaic Solar Array Cells Background
      ctx.fillStyle = "#0b2254";
      ctx.fillRect(40, 24, W - 80, H - 48);
      ctx.strokeStyle = "rgba(56, 242, 255, 0.35)";
      ctx.lineWidth = 2;
      ctx.strokeRect(40, 24, W - 80, H - 48);

      // Solar cell grid + transparent ITO electrode traces
      ctx.strokeStyle = "rgba(56, 242, 255, 0.16)";
      ctx.lineWidth = 1;
      for (let gx = 40; gx <= W - 40; gx += 70) {
        ctx.beginPath(); ctx.moveTo(gx, 24); ctx.lineTo(gx, H - 24); ctx.stroke();
      }
      for (let gy = 24; gy <= H - 24; gy += 44) {
        ctx.beginPath(); ctx.moveTo(40, gy); ctx.lineTo(W - 40, gy); ctx.stroke();
      }

      // Traveling Electrostatic Wave Front
      if (pulsing) {
        waveX += 11;
        const grad = ctx.createLinearGradient(waveX - 45, 0, waveX + 25, 0);
        grad.addColorStop(0, "rgba(56, 242, 255, 0)");
        grad.addColorStop(0.65, "rgba(56, 242, 255, 0.42)");
        grad.addColorStop(1, "rgba(255, 79, 216, 0.65)");
        ctx.fillStyle = grad;
        ctx.fillRect(Math.max(40, waveX - 45), 24, 70, H - 48);

        for (const g of grains) {
          if (!g.lifted && Math.abs(g.x - waveX) < 34) {
            g.lifted = true;
            g.vx = 3.5 + Math.random() * 5;
            g.vy = -3 - Math.random() * 4.5;
          }
        }
        if (waveX > W + 50) {
          pulsing = false;
          updateReadouts();
        }
      }

      // Update & Draw Regolith Dust Grains
      for (let i = grains.length - 1; i >= 0; i--) {
        const g = grains[i];
        if (g.lifted) {
          g.x += g.vx;
          g.y += g.vy;
          g.vy += 0.14;
          if (g.y < -15 || g.y > H + 15 || g.x > W + 20) {
            grains.splice(i, 1);
            updateReadouts();
            continue;
          }
        }
        ctx.fillStyle = g.lifted ? "#7ef7ff" : "#8e95a5";
        ctx.beginPath();
        ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    requestAnimationFrame(draw);
  };
  updateReadouts();
  requestAnimationFrame(draw);
}

/* =========================================================
   V12-3: AGENTIC AI MULTI-STEP MISSION PLANNER
   ========================================================= */
function setupAgenticAI() {
  const goalBtns = [...document.querySelectorAll(".agentic-goal-btn")];
  const runBtn = document.querySelector("#agentic-run-btn");
  const statusEl = document.querySelector("#agentic-status");
  const termEl = document.querySelector("#agentic-terminal");
  const steps = [...document.querySelectorAll(".agent-step")];
  if (!runBtn || !termEl || !steps.length) return;

  const plans = {
    ice: {
      name: "Harvest Polar Water Ice",
      subs: [
        "Split into 3 tasks: Shackleton scan, route pathing, drill thermal check",
        "Tool [LidarScan]: Crater rim slope 9.4° · Ice concentration 6.2% wt",
        "Guardrail [SafetyCheck]: Rover battery 84% > 40% min · Human sign-off OK",
        "Result: Autonomous drill dispatched; 14.2 kg water ice scheduled for ISRU"
      ],
      logs: [
        "[PLANNER] Decomposing goal: 'Harvest Polar Water Ice' into 4 verified steps…",
        "[TOOL_CALL] query_lunar_lidar(sector='Shackleton-Rim-B') -> slope=9.4deg, ice_detected=true",
        "[TOOL_CALL] check_power_budget(rover='SELENE-02') -> reserve=84%, margin=SAFE",
        "[SAFETY_GATE] Verifying human-in-the-loop constraints & thermal limits… PASSED ✓",
        "[ACTION_EXEC] Dispatched rover along low-slope corridor. Mission Complete!"
      ]
    },
    solar: {
      name: "Align Shadow-Crater Relay",
      subs: [
        "Compute sun elevation angle & shadowed rover coordinates",
        "Tool [OrbitalEph]: Relay-2 line-of-sight locked for 48 mins",
        "Guardrail [LaserSafety]: Optical beam density within receiver rating",
        "Result: 540 W wireless laser power locked onto crater rover array"
      ],
      logs: [
        "[PLANNER] Decomposing goal: 'Align Shadow-Crater Relay'…",
        "[TOOL_CALL] get_ephemeris(orbiter='SELENE-Relay-2') -> elevation=64.2deg, window=48m",
        "[TOOL_CALL] calibrate_mirror_gimbal(target='Crater-Rover-1') -> alignment_error=0.002deg",
        "[SAFETY_GATE] Checking optical exclusion zone around crew habitat… CLEAR ✓",
        "[ACTION_EXEC] Wireless laser power beam active: delivering 540 W to shadowed crater!"
      ]
    },
    rescue: {
      name: "Dispatch Medical Rover",
      subs: [
        "Locate astronaut suit beacon & map fastest obstacle-free path",
        "Tool [SwarmMesh]: 3 scout drones cleared debris from North Ridge",
        "Guardrail [CrewProtect]: Speed capped at 12 km/h near EVA team",
        "Result: Supply rover arrived in 4m 12s with backup oxygen & med-kit"
      ],
      logs: [
        "[PLANNER] Emergency priority: 'Dispatch Medical Rover' to EVA-02…",
        "[TOOL_CALL] ping_suit_telemetry(crew='EVA-02') -> dist=620m, oxygen_reserve=61%",
        "[TOOL_CALL] drone_swarm_recon(corridor='North-Ridge') -> 0_boulders_blocking",
        "[SAFETY_GATE] Enforcing proximity speed limiter & commander confirmation… APPROVED ✓",
        "[ACTION_EXEC] Rescue Rover delivered backup O₂ canister safely. Mission Complete!"
      ]
    }
  };

  let currentGoal = "ice";
  let running = false;

  const applyGoal = id => {
    currentGoal = id;
    const p = plans[id];
    steps.forEach((st, idx) => {
      st.classList.remove("is-running", "is-done");
      const badge = st.querySelector(".agent-step-badge");
      if (badge) badge.textContent = "READY";
      const sub = st.querySelector("small");
      if (sub && p.subs[idx]) sub.textContent = p.subs[idx];
    });
    termEl.innerHTML = `<div>&gt; Goal loaded: <strong>${p.name}</strong>. Ready to execute autonomous agent loop.</div>`;
  };

  goalBtns.forEach(btn => btn.addEventListener("click", () => {
    if (running) return;
    goalBtns.forEach(b => {
      const act = b === btn;
      b.classList.toggle("is-active", act);
      b.setAttribute("aria-pressed", String(act));
    });
    applyGoal(btn.dataset.goal || "ice");
    window.futureTechSfx?.("neural");
  }));

  const wait = ms => new Promise(r => window.setTimeout(r, ms));

  runBtn.addEventListener("click", async () => {
    if (running) return;
    running = true;
    runBtn.disabled = true;
    applyGoal(currentGoal);
    const p = plans[currentGoal];
    termEl.innerHTML = "";
    if (statusEl) statusEl.textContent = "Agent executing multi-step tool loop…";

    for (let i = 0; i < steps.length; i++) {
      const st = steps[i];
      st.classList.add("is-running");
      const badge = st.querySelector(".agent-step-badge");
      if (badge) badge.textContent = "RUNNING…";

      const line = document.createElement("div");
      line.textContent = `> ${p.logs[i]}`;
      termEl.appendChild(line);
      termEl.scrollTop = termEl.scrollHeight;
      window.futureTechSfx?.("step");
      await wait(620);

      st.classList.remove("is-running");
      st.classList.add("is-done");
      if (badge) badge.textContent = "DONE ✓";
    }

    const finalLine = document.createElement("div");
    finalLine.style.color = "#5af0d2";
    finalLine.textContent = `> ${p.logs[4]}`;
    termEl.appendChild(finalLine);
    termEl.scrollTop = termEl.scrollHeight;

    if (statusEl) statusEl.textContent = "✅ Agentic workflow complete with all safety checks verified!";
    window.futureTechSfx?.("win");
    window.futureTechUnlock?.("swarm");
    running = false;
    runBtn.disabled = false;
  });

  applyGoal("ice");
}

/* =========================================================
   V12-4: PHYSICAL AI DRONE SWARM & LIDAR MAPPER
   ========================================================= */
function setupDroneSwarm() {
  const canvas = document.querySelector("#swarm-canvas");
  const mappedEl = document.querySelector("#swarm-mapped");
  const rescuedEl = document.querySelector("#swarm-rescued");
  const toolBtns = [...document.querySelectorAll("[data-swarm-tool]")];
  const scatterBtn = document.querySelector("#swarm-scatter-btn");
  const resetBtn = document.querySelector("#swarm-reset-btn");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const W = canvas.width, H = canvas.height;
  const COLS = 23, ROWS = 9;
  const cellW = W / COLS, cellH = H / ROWS;

  let tool = "beacon";
  let rescued = 0;
  let explored = new Uint8Array(COLS * ROWS);
  let obstacles = [
    { x: 280, y: 140, r: 28 },
    { x: 620, y: 210, r: 32 },
    { x: 460, y: 95, r: 24 }
  ];
  let beacons = [
    { x: 760, y: 90, pulse: 0 },
    { x: 180, y: 270, pulse: 1.5 }
  ];

  const drones = Array.from({ length: 6 }, (_, i) => ({
    x: W / 2 + Math.cos((i / 6) * Math.PI * 2) * 40,
    y: H / 2 + Math.sin((i / 6) * Math.PI * 2) * 40,
    vx: Math.cos((i / 6) * Math.PI * 2) * 2.2,
    vy: Math.sin((i / 6) * Math.PI * 2) * 2.2
  }));

  toolBtns.forEach(btn => btn.addEventListener("click", () => {
    tool = btn.dataset.swarmTool || "beacon";
    toolBtns.forEach(b => {
      const act = b === btn;
      b.classList.toggle("is-active", act);
      b.setAttribute("aria-pressed", String(act));
    });
  }));

  scatterBtn?.addEventListener("click", () => {
    drones.forEach((d, i) => {
      const ang = (i / drones.length) * Math.PI * 2 + Math.random() * 0.5;
      d.vx = Math.cos(ang) * 3.1;
      d.vy = Math.sin(ang) * 3.1;
    });
    window.futureTechSfx?.("neural");
  });

  resetBtn?.addEventListener("click", () => {
    explored.fill(0);
    rescued = 0;
    if (rescuedEl) rescuedEl.textContent = "0";
  });

  canvas.addEventListener("pointerdown", e => {
    const r = canvas.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * W;
    const y = ((e.clientY - r.top) / r.height) * H;
    if (tool === "beacon") {
      beacons.push({ x, y, pulse: 0 });
      window.futureTechSfx?.("holo");
    } else {
      obstacles.push({ x, y, r: 26 });
      window.futureTechSfx?.("step");
    }
  });

  const step = () => {
    if (!document.hidden && ctx) {
      ctx.fillStyle = "#040714";
      ctx.fillRect(0, 0, W, H);

      // Draw Fog-of-War & Explored Lidar Grid
      let litCount = 0;
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const isLit = explored[r * COLS + c] === 1;
          if (isLit) {
            litCount++;
            ctx.fillStyle = "rgba(56, 242, 255, 0.08)";
            ctx.fillRect(c * cellW + 1, r * cellH + 1, cellW - 2, cellH - 2);
          } else {
            ctx.strokeStyle = "rgba(164, 187, 255, 0.06)";
            ctx.strokeRect(c * cellW, r * cellH, cellW, cellH);
          }
        }
      }
      if (mappedEl) mappedEl.textContent = `${Math.round((litCount / (COLS * ROWS)) * 100)}%`;

      // Obstacles
      for (const ob of obstacles) {
        ctx.fillStyle = "#1c2440";
        ctx.strokeStyle = "#a78bfa";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(ob.x, ob.y, ob.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Rescue Beacons
      for (let i = beacons.length - 1; i >= 0; i--) {
        const b = beacons[i];
        b.pulse += 0.08;
        ctx.strokeStyle = "rgba(255, 79, 216, 0.55)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(b.x, b.y, 12 + Math.sin(b.pulse) * 6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "#ff4fd8";
        ctx.beginPath();
        ctx.arc(b.x, b.y, 6, 0, Math.PI * 2);
        ctx.fill();
      }

      // Decentralized Physical AI Steering for Each Drone
      drones.forEach((d, idx) => {
        // 1. Repel from other drones (swarm separation)
        drones.forEach((other, j) => {
          if (idx === j) return;
          const dx = d.x - other.x, dy = d.y - other.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 0 && dist < 58) {
            d.vx += (dx / dist) * 0.14;
            d.vy += (dy / dist) * 0.14;
          }
        });

        // 2. Avoid obstacles via Lidar proximity
        for (const ob of obstacles) {
          const dx = d.x - ob.x, dy = d.y - ob.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 0 && dist < ob.r + 34) {
            d.vx += (dx / dist) * 0.35;
            d.vy += (dy / dist) * 0.35;
          }
        }

        // 3. Attract to nearest rescue beacon if any exist
        if (beacons.length) {
          let nearest = beacons[0], minD = Infinity;
          for (const b of beacons) {
            const dist = Math.hypot(b.x - d.x, b.y - d.y);
            if (dist < minD) { minD = dist; nearest = b; }
          }
          if (minD < 260) {
            d.vx += ((nearest.x - d.x) / Math.max(1, minD)) * 0.12;
            d.vy += ((nearest.y - d.y) / Math.max(1, minD)) * 0.12;
          }
          if (minD < 18) {
            const bi = beacons.indexOf(nearest);
            if (bi >= 0) beacons.splice(bi, 1);
            rescued++;
            if (rescuedEl) rescuedEl.textContent = String(rescued);
            window.futureTechSfx?.("correct");
            window.futureTechUnlock?.("swarm");
          }
        }

        // Clamp speed & bounce walls
        const spd = Math.hypot(d.vx, d.vy) || 1;
        const maxSpd = 2.6;
        d.vx = (d.vx / spd) * Math.min(maxSpd, Math.max(1.4, spd));
        d.vy = (d.vy / spd) * Math.min(maxSpd, Math.max(1.4, spd));
        d.x += d.vx;
        d.y += d.vy;
        if (d.x < 22) { d.x = 22; d.vx = Math.abs(d.vx); }
        if (d.x > W - 22) { d.x = W - 22; d.vx = -Math.abs(d.vx); }
        if (d.y < 22) { d.y = 22; d.vy = Math.abs(d.vy); }
        if (d.y > H - 22) { d.y = H - 22; d.vy = -Math.abs(d.vy); }

        // Mark Lidar explored cells around drone
        const col = Math.floor(d.x / cellW);
        const row = Math.floor(d.y / cellH);
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const rr = row + dr, cc = col + dc;
            if (rr >= 0 && rr < ROWS && cc >= 0 && cc < COLS) {
              explored[rr * COLS + cc] = 1;
            }
          }
        }

        // Draw Lidar scan circle + Drone mesh links
        ctx.strokeStyle = "rgba(90, 240, 210, 0.24)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(d.x, d.y, 34, 0, Math.PI * 2);
        ctx.stroke();

        // Drone body
        ctx.fillStyle = "#38f2ff";
        ctx.beginPath();
        ctx.arc(d.x, d.y, 6, 0, Math.PI * 2);
        ctx.fill();
      });

      // Draw Mesh Network lines between nearby drones
      ctx.strokeStyle = "rgba(56, 242, 255, 0.22)";
      ctx.lineWidth = 1;
      for (let i = 0; i < drones.length; i++) {
        for (let j = i + 1; j < drones.length; j++) {
          if (Math.hypot(drones[i].x - drones[j].x, drones[i].y - drones[j].y) < 210) {
            ctx.beginPath();
            ctx.moveTo(drones[i].x, drones[i].y);
            ctx.lineTo(drones[j].x, drones[j].y);
            ctx.stroke();
          }
        }
      }
    }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* =========================================================
   V12-5: ORBITAL AI & LUNAR POWER-BEAMING LAB
   ========================================================= */
function setupPowerBeaming() {
  const canvas = document.querySelector("#pb-canvas");
  const angleIn = document.querySelector("#pb-angle");
  const angleVal = document.querySelector("#pb-angle-val");
  const chargeEl = document.querySelector("#pb-rover-charge");
  const tflopsEl = document.querySelector("#pb-ai-tflops");
  const lockPill = document.querySelector("#pb-lock-pill");
  const autoLockBtn = document.querySelector("#pb-auto-lock");
  if (!canvas || !angleIn) return;

  const ctx = canvas.getContext("2d");
  const W = canvas.width, H = canvas.height;
  const TARGET_ANGLE = 62;
  let roverCharge = 40;
  let wasLocked = false;

  autoLockBtn?.addEventListener("click", () => {
    angleIn.value = String(TARGET_ANGLE);
    window.futureTechSfx?.("holo");
  });

  const draw = () => {
    if (!document.hidden && ctx) {
      const angle = Number(angleIn.value);
      if (angleVal) angleVal.textContent = `${angle}°`;
      const err = Math.abs(angle - TARGET_ANGLE);
      const locked = err <= 4;

      if (locked) {
        roverCharge = Math.min(100, roverCharge + 0.14);
        if (!wasLocked) {
          wasLocked = true;
          window.futureTechUnlock?.("power");
        }
      } else {
        wasLocked = false;
        roverCharge = Math.max(18, roverCharge - 0.03);
      }

      if (chargeEl) chargeEl.textContent = `${Math.round(roverCharge)}%`;
      if (tflopsEl) tflopsEl.textContent = `${locked ? 480 : 120} TFLOPS`;
      if (lockPill) {
        lockPill.classList.toggle("is-locked", locked);
        lockPill.textContent = locked ? "⚡ CRATER RECEIVER LOCKED" : "AIM MIRROR TO 62°";
      }

      ctx.clearRect(0, 0, W, H);

      // Sunbeam entering orbital AI & power-beaming satellite
      const satX = 270, satY = 64;
      ctx.fillStyle = "rgba(251, 191, 36, 0.16)";
      ctx.beginPath();
      ctx.moveTo(0, 10);
      ctx.lineTo(satX, satY - 14);
      ctx.lineTo(satX, satY + 14);
      ctx.lineTo(0, 95);
      ctx.closePath();
      ctx.fill();

      // Lunar terrain with permanently shadowed Shackleton Crater on right
      ctx.fillStyle = "#161d33";
      ctx.beginPath();
      ctx.moveTo(0, 210);
      ctx.lineTo(480, 200);
      ctx.lineTo(540, 175); // Crater rim blocks low sunlight!
      ctx.lineTo(640, 255); // Deep shadowed crater floor
      ctx.lineTo(760, 255);
      ctx.lineTo(825, 185);
      ctx.lineTo(W, 195);
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();

      // Shadowed crater rover receiver at (700, 245)
      const rx = 700, ry = 245;
      ctx.fillStyle = locked ? "#5af0d2" : "#38f2ff";
      ctx.fillRect(rx - 18, ry - 12, 36, 12);
      ctx.fillStyle = "#93a7d1";
      ctx.font = "700 11px monospace";
      ctx.textAlign = "center";
      ctx.fillText("SHADOWED CRATER ROVER", rx, ry + 18);

      // Laser Beam from Orbital Satellite based on Mirror Angle
      const rad = ((angle - 10) * Math.PI) / 180;
      const beamEndX = locked ? rx : satX + Math.cos(rad) * 520;
      const beamEndY = locked ? ry - 10 : satY + Math.sin(rad) * 520;

      ctx.strokeStyle = locked ? "#5af0d2" : "#ff4fd8";
      ctx.lineWidth = locked ? 5 : 3;
      ctx.shadowColor = ctx.strokeStyle;
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.moveTo(satX + 18, satY + 10);
      ctx.lineTo(beamEndX, beamEndY);
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Draw Orbital AI & Laser Satellite
      ctx.fillStyle = "#1d4ed8";
      ctx.fillRect(satX - 58, satY - 8, 116, 16);
      ctx.fillStyle = "#e8f4ff";
      ctx.fillRect(satX - 18, satY - 16, 36, 32);
      ctx.fillStyle = "#7ef7ff";
      ctx.fillText("ORBITAL AI + LASER RELAY", satX, satY - 26);
    }
    requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
}

/* =========================================================
   V12-6: COMPUTER WEEK LIVE AUDIENCE POLL & HALL OF FAME
   ========================================================= */
function setupLiveStage() {
  const topicSel = document.querySelector("#poll-topic-select");
  const qText = document.querySelector("#poll-question-text");
  const optsWrap = document.querySelector("#poll-options");
  const totalEl = document.querySelector("#poll-total-votes");
  const resetBtn = document.querySelector("#poll-reset-btn");
  const hfList = document.querySelector("#hf-list");
  const hfForm = document.querySelector("#hf-form");
  const hfName = document.querySelector("#hf-name");
  const hfNote = document.querySelector("#hf-note");
  if (!optsWrap || !hfList) return;

  const polls = [
    {
      q: "Should AI decide rocket aborts or medical alerts alone?",
      options: ["Yes — AI reacts in milliseconds", "No — Humans must confirm critical calls", "Hybrid — AI acts first, human verifies"],
      votes: [11, 9, 18]
    },
    {
      q: "Would you volunteer for a 28-day stay at Base Tranquillity?",
      options: ["Sign me up immediately! 🚀", "Only after 3D-printed domes are tested", "I'll pilot rovers from Earth 😄"],
      votes: [16, 12, 7]
    },
    {
      q: "Which future tech will change daily life most by 2040?",
      options: ["Autonomous Physical AI Robots", "Quantum Computing & Encryption", "Clean Smart-City Energy Grids"],
      votes: [15, 10, 13]
    }
  ];

  let pollIdx = 0;

  const renderPoll = () => {
    const p = polls[pollIdx];
    if (qText) qText.textContent = p.q;
    const total = p.votes.reduce((a, b) => a + b, 0);
    if (totalEl) totalEl.textContent = `${total} audience votes cast`;

    optsWrap.replaceChildren(...p.options.map((label, i) => {
      const pct = total ? Math.round((p.votes[i] / total) * 100) : 0;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "poll-opt-btn";
      btn.innerHTML = `<div class="poll-opt-fill" style="width:${pct}%"></div><span>${label}</span><strong>${pct}% (${p.votes[i]})</strong>`;
      btn.addEventListener("click", () => {
        p.votes[i]++;
        window.futureTechSfx?.("correct");
        window.futureTechReact?.("👏");
        renderPoll();
      });
      return btn;
    }));
  };

  topicSel?.addEventListener("change", () => {
    pollIdx = Number(topicSel.value) || 0;
    renderPoll();
  });
  resetBtn?.addEventListener("click", () => {
    polls[pollIdx].votes = polls[pollIdx].options.map(() => 0);
    renderPoll();
  });
  renderPoll();

  // Local Hall of Fame Leaderboard
  let sessionQuiz = 0;
  let sessionRover = 0;
  let sessionArcade = 0;

  let board = [
    { name: "Kartik (Team)", pts: 640 },
    { name: "Ashrav (Team)", pts: 615 },
    { name: "Poorab (Team)", pts: 590 },
    { name: "Hitansh (Team)", pts: 565 }
  ];
  try {
    const saved = JSON.parse(localStorage.getItem("future-tech-hof-v12") || "null");
    if (Array.isArray(saved) && saved.length) board = saved;
  } catch { /* ignore */ }

  const renderBoard = () => {
    board.sort((a, b) => b.pts - a.pts);
    hfList.replaceChildren(...board.slice(0, 6).map((entry, idx) => {
      const li = document.createElement("li");
      li.className = "hf-row";
      const medal = idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : `#${idx + 1}`;
      li.innerHTML = `<span>${medal} <strong>${entry.name}</strong></span><b>${entry.pts} PTS</b>`;
      return li;
    }));
  };

  window.futureTechSyncScore = data => {
    if (typeof data.quiz === "number") sessionQuiz = Math.max(sessionQuiz, data.quiz);
    if (typeof data.rover === "number") sessionRover = Math.max(sessionRover, data.rover);
    if (typeof data.arcade === "number") sessionArcade = Math.max(sessionArcade, data.arcade);
  };

  hfForm?.addEventListener("submit", e => {
    e.preventDefault();
    const name = hfName?.value.trim();
    if (!name) return;
    let badgeCount = 0;
    try { badgeCount = JSON.parse(localStorage.getItem("future-tech-badges") || "[]").length; } catch { /* ignore */ }
    const totalPts = 250 + sessionQuiz * 60 + sessionRover + sessionArcade + badgeCount * 35;

    const existing = board.find(item => item.name.toLowerCase() === name.toLowerCase());
    if (existing) existing.pts = Math.max(existing.pts, totalPts);
    else board.push({ name, pts: totalPts });

    try { localStorage.setItem("future-tech-hof-v12", JSON.stringify(board)); } catch { /* ignore */ }
    hfName.value = "";
    renderBoard();
    window.futureTechConfetti?.();
    if (hfNote) hfNote.textContent = `🎉 Logged ${name} with ${totalPts} PTS (Quiz + Rover + ${badgeCount} Badges)!`;
  });

  renderBoard();
}


/* =========================================================
   V13: 3D PERSPECTIVE SCROLL ENGINE, PINNED 3D CARD STACK,
   CLICK-TO-FLIP HOLO CARDS & UNIVERSAL 3D FOIL TILT
   ========================================================= */
function setup3DScrollAndCards(reducedMotion) {
  const toggleBtn = document.querySelector("#q-3dscroll");
  const statusPill = document.querySelector("#quantum-status-pill");

  // 1. Toggle 3D Scroll FX from Quantum Deck
  toggleBtn?.addEventListener("click", () => {
    const next = document.body.dataset["3dScroll"] === "off" ? "on" : "off";
    document.body.dataset["3dScroll"] = next;
    toggleBtn.classList.toggle("is-on", next === "on");
    toggleBtn.setAttribute("aria-pressed", String(next === "on"));
    window.futureTechSfx?.("holo");
    if (statusPill) statusPill.textContent = next === "on" ? "3D SCROLL FX · ACTIVE" : "FLAT SCROLL · ACTIVE";
  });

  // 2. Assign Stagger Indices to Cards inside Grids for Cascading 3D Reveals
  const gridSelectors = [
    ".fact-grid",
    ".computer-cycle-grid",
    ".neural-grid",
    ".feature-grid",
    ".impact-grid",
    ".mission-grid",
    ".passport-grid",
    ".mission-classes-grid",
    ".timeline",
    ".live-stage-grid"
  ];
  gridSelectors.forEach(sel => {
    document.querySelectorAll(sel).forEach(grid => {
      [...grid.children].forEach((child, idx) => {
        child.style.setProperty("--stagger-i", String(Math.min(idx, 6)));
      });
    });
  });

  // 3. Universal 3D Holographic Card Tilt + Cursor-Tracking Foil Glare
  const cardSelector = [
    ".fact-card",
    ".mini-card",
    ".neural-card",
    ".impact-card",
    ".mission-card",
    ".badge-card",
    ".timeline-card",
    ".mission-class-card",
    ".art-panel",
    ".boarding-pass-preview",
    ".diorama-stage-card",
    ".diorama-inspector-card",
    ".stage-poll-card",
    ".hall-fame-card",
    ".qubit-sphere-card",
    ".qubit-controls-card",
    ".ai-trainer-canvas-card",
    ".ai-trainer-controls-card"
  ].join(", ");

  const allCards = [...document.querySelectorAll(cardSelector)];
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

  allCards.forEach(card => {
    card.classList.add("card-3d-fx");
    if (reducedMotion || !finePointer) return;

    let rect = null;
    let raf = 0;
    let lx = 0, ly = 0;

    card.addEventListener("pointerenter", () => {
      if (document.body.dataset["3dScroll"] === "off") return;
      rect = card.getBoundingClientRect();
      card.classList.add("is-tilting");
    });

    card.addEventListener("pointermove", e => {
      if (document.body.dataset["3dScroll"] === "off") return;
      if (!rect) rect = card.getBoundingClientRect();
      lx = e.clientX;
      ly = e.clientY;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        if (!rect) return;
        const px = Math.max(0, Math.min(1, (lx - rect.left) / Math.max(1, rect.width)));
        const py = Math.max(0, Math.min(1, (ly - rect.top) / Math.max(1, rect.height)));
        const rx = ((0.5 - py) * 14).toFixed(2);
        const ry = ((px - 0.5) * 14).toFixed(2);
        card.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
        card.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
        card.style.setProperty("--tilt-rx", `${rx}deg`);
        card.style.setProperty("--tilt-ry", `${ry}deg`);
      });
    }, { passive: true });

    const resetTilt = () => {
      rect = null;
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      card.classList.remove("is-tilting");
      card.style.removeProperty("--tilt-rx");
      card.style.removeProperty("--tilt-ry");
    };
    card.addEventListener("pointerleave", resetTilt);
    card.addEventListener("pointercancel", resetTilt);
  });

  // 4. Pinned 3D Scroll Card Stack & Click-to-Flip Holo Deck (#holo-cards-3d)
  const stackSection = document.querySelector("#holo-cards-3d");
  const stackCards = [...document.querySelectorAll(".stack-card-3d")];
  const stackCounter = document.querySelector("#holo-stack-counter");
  const stackDots = [...document.querySelectorAll(".stack-dot")];

  if (stackSection && stackCards.length) {
    // Click or Enter/Space flips card 180 degrees in 3D + cursor foil tracking
    stackCards.forEach(card => {
      const toggleFlip = () => {
        const flipped = card.classList.toggle("is-flipped");
        card.setAttribute("aria-pressed", String(flipped));
        window.futureTechSfx?.("holo");
      };
      card.addEventListener("click", toggleFlip);
      card.addEventListener("keydown", e => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggleFlip();
        }
      });
      if (!reducedMotion && finePointer) {
        card.addEventListener("pointermove", e => {
          const r = card.getBoundingClientRect();
          const px = ((e.clientX - r.left) / Math.max(1, r.width)) * 100;
          const py = ((e.clientY - r.top) / Math.max(1, r.height)) * 100;
          card.style.setProperty("--mx", `${px.toFixed(1)}%`);
          card.style.setProperty("--my", `${py.toFixed(1)}%`);
        }, { passive: true });
      }
    });

    // Click dots to smoothly scroll to that exact card in the 3D stack
    stackDots.forEach(dot => dot.addEventListener("click", () => {
      const idx = Number(dot.dataset.stackJump) || 0;
      const rect = stackSection.getBoundingClientRect();
      const absTop = window.scrollY + rect.top;
      const span = Math.max(1, stackSection.offsetHeight - window.innerHeight);
      const targetY = absTop + (idx / Math.max(1, stackCards.length - 1)) * span;
      window.scrollTo({ top: targetY, behavior: reducedMotion ? "auto" : "smooth" });
      window.futureTechSfx?.("neural");
    }));

    if (!reducedMotion) {
      let lastStackP = -1;
      const renderStack = () => {
        const rect = stackSection.getBoundingClientRect();
        const vh = window.innerHeight || 1;
        if (rect.bottom > 0 && rect.top < vh) {
          const span = Math.max(1, rect.height - vh);
          const p = Math.max(0, Math.min(1, -rect.top / span));
          if (Math.abs(p - lastStackP) > 0.0002 || lastStackP === -1) {
            lastStackP = p;
            const total = stackCards.length;
            const f = p * (total - 1);
            const activeIdx = Math.round(f);

            stackCards.forEach((card, i) => {
              const delta = i - f; // 0 = front & center, < 0 = stacked behind, > 0 = incoming below
              let ty = 0, tz = 0, rx = 0, scale = 1, opacity = 1;

              if (delta < 0) {
                // Card has passed center: recess backward into a physical 3D deck
                const depth = Math.min(3, -delta);
                ty = -depth * 26;
                tz = -depth * 130;
                rx = depth * 6;
                scale = Math.max(0.76, 1 - depth * 0.075);
                opacity = Math.max(0.18, 1 - depth * 0.34);
              } else {
                // Upcoming card glides upward and pitches cleanly into flat focus
                const dist = Math.min(2.2, delta);
                ty = dist * 290;
                tz = -dist * 90;
                rx = -dist * 18;
                scale = Math.max(0.84, 1 - dist * 0.06);
                opacity = dist > 1.35 ? 0 : Math.max(0, 1 - dist * 0.72);
              }

              card.style.zIndex = String(10 + i);
              card.style.opacity = opacity.toFixed(3);
              card.style.pointerEvents = Math.abs(delta) < 0.45 ? "auto" : "none";
              card.style.transform = `translate3d(0, ${ty.toFixed(1)}px, ${tz.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
              card.classList.toggle("is-active", i === activeIdx);
            });

            if (stackCounter) stackCounter.textContent = `CARD 0${activeIdx + 1} / 0${total}`;
            stackDots.forEach((d, idx) => d.classList.toggle("is-active", idx === activeIdx));
          }
        }
        requestAnimationFrame(renderStack);
      };
      requestAnimationFrame(renderStack);
    }
  }

  // 5. Continuous 3D Perspective Scroll Depth & Velocity Pitch for Page Modules
  if (reducedMotion) return;

  const scrollTargetSelector = [
    ".hero",
    ".neural-live-console",
    ".quantum-deck",
    ".face-reactor-card",
    ".launch-countdown-bar",
    ".boarding-studio",
    ".diorama-layout",
    ".dust-shield-card",
    ".ai-trainer-layout",
    ".agentic-card",
    ".jarvis-layout",
    ".robot-studio-layout",
    ".code-bot-layout",
    ".swarm-card",
    ".rover-game-card",
    ".mini-arcade-card",
    ".qubit-layout",
    ".cipher-lab-card",
    ".holo-draw-card",
    ".laser-comms-card",
    ".power-beam-card",
    ".energy-grid-card",
    ".cyber-lab-card",
    ".spot-ai-card",
    ".quiz-card",
    ".idea-lab-grid",
    ".path-finder-app",
    ".closing-card",
    ".live-stage-grid",
    ".thank-you-card"
  ].join(", ");

  const scrollTargets = [...document.querySelectorAll(scrollTargetSelector)];
  const visibleSet = new Set();

  scrollTargets.forEach(el => el.classList.add("scroll-3d-target"));

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) visibleSet.add(entry.target);
        else {
          visibleSet.delete(entry.target);
          entry.target.style.removeProperty("--s3d-rx");
          entry.target.style.removeProperty("--s3d-z");
          entry.target.style.removeProperty("--s3d-s");
          entry.target.style.removeProperty("--s3d-y");
        }
      });
    }, { rootMargin: "120px 0px 120px 0px", threshold: 0 });
    scrollTargets.forEach(el => io.observe(el));
  }

  let prevScrollY = window.scrollY;
  let scrollVelocity = 0;

  const tick3DScroll = () => {
    const enabled = document.body.dataset["3dScroll"] !== "off"
      && !document.hidden
      && !document.body.classList.contains("hand-tracking-active");

    if (enabled && visibleSet.size > 0) {
      const curY = window.scrollY;
      const rawDelta = curY - prevScrollY;
      prevScrollY = curY;
      // Smooth spring-damped scroll velocity impulse
      scrollVelocity = scrollVelocity * 0.84 + Math.max(-28, Math.min(28, rawDelta)) * 0.16;

      const vh = window.innerHeight || 1;
      const midY = vh * 0.5;

      visibleSet.forEach(el => {
        const r = el.getBoundingClientRect();
        const center = r.top + r.height * 0.5;
        // Normalized offset: -1 (above viewport) -> 0 (center) -> +1 (below viewport)
        const norm = Math.max(-1.15, Math.min(1.15, (center - midY) / (vh * 0.72)));
        const absN = Math.abs(norm);
        // Flat deadzone in the middle 28% so reading & clicking inside labs stays razor-sharp!
        const edge = Math.max(0, absN - 0.28) / 0.87;
        const sign = norm >= 0 ? 1 : -1;

        const rx = (-sign * edge * 8.5 + scrollVelocity * 0.14).toFixed(2);
        const tz = (-edge * 48).toFixed(1);
        const scale = (1 - edge * 0.042).toFixed(4);
        const ty = (sign * edge * 14).toFixed(1);

        el.style.setProperty("--s3d-rx", `${rx}deg`);
        el.style.setProperty("--s3d-z", `${tz}px`);
        el.style.setProperty("--s3d-s", scale);
        el.style.setProperty("--s3d-y", `${ty}px`);
      });
    } else {
      prevScrollY = window.scrollY;
      scrollVelocity *= 0.8;
    }
    requestAnimationFrame(tick3DScroll);
  };
  requestAnimationFrame(tick3DScroll);
}


/* =========================================================
   V14: FUTURE.TECH MINI-GAMES ARCADE (5 PLAYABLE GAMES)
   1. Cyber Firewall Defense   2. Quantum 3D Memory Match
   3. Binary Speed Blitz       4. Lunar Precision Lander
   5. Cyber Neon Snake
   ========================================================= */
function setupMiniArcade() {
  const tabs = [...document.querySelectorAll(".arcade-tab")];
  const panels = [...document.querySelectorAll(".arcade-panel")];
  if (!tabs.length) return;

  let activeGame = "firewall";
  const switchTab = gameId => {
    activeGame = gameId;
    tabs.forEach(t => {
      const sel = t.dataset.arcadeGame === gameId;
      t.classList.toggle("is-active", sel);
      t.setAttribute("aria-selected", String(sel));
    });
    panels.forEach(p => {
      p.hidden = p.id !== `panel-${gameId}`;
    });
    window.futureTechSfx?.("neural");
  };
  tabs.forEach(t => t.addEventListener("click", () => switchTab(t.dataset.arcadeGame || "firewall")));

  /* -------------------------------------------------------
     GAME 1: CYBER FIREWALL DEFENSE
     ------------------------------------------------------- */
  (() => {
    const canvas = document.querySelector("#fw-canvas");
    const overlay = document.querySelector("#fw-overlay");
    const titleEl = document.querySelector("#fw-overlay-title");
    const copyEl = document.querySelector("#fw-overlay-copy");
    const startBtn = document.querySelector("#fw-start-btn");
    const scoreEl = document.querySelector("#fw-score");
    const shieldsEl = document.querySelector("#fw-shields");
    const waveEl = document.querySelector("#fw-wave");
    const bestEl = document.querySelector("#fw-best");
    if (!canvas || !startBtn) return;

    const ctx = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;
    const CX = W / 2, CY = H / 2;

    let running = false;
    let score = 0, shields = 3, wave = 1, spawnTick = 0;
    let best = 0;
    try { best = Number(localStorage.getItem("ft-arcade-fw-best") || "0"); } catch { /* ignore */ }
    if (bestEl) bestEl.textContent = String(best);

    let entities = [];
    let lasers = [];
    let sparks = [];

    const syncHud = () => {
      if (scoreEl) scoreEl.textContent = String(score);
      if (shieldsEl) shieldsEl.textContent = "❤️".repeat(Math.max(0, shields)) || "💥";
      if (waveEl) waveEl.textContent = String(wave);
      if (bestEl) bestEl.textContent = String(best);
    };

    const endRun = () => {
      running = false;
      if (score > best) {
        best = score;
        try { localStorage.setItem("ft-arcade-fw-best", String(best)); } catch { /* ignore */ }
      }
      window.futureTechSyncScore?.({ arcade: score });
      syncHud();
      if (titleEl) titleEl.textContent = `Firewall Breached · ${score} PTS`;
      if (copyEl) copyEl.textContent = score >= 120
        ? "🎮 Awesome defense! Arcade Champion badge unlocked—try beating your high score!"
        : "Score 120+ points to unlock the Arcade Champion passport badge!";
      startBtn.textContent = "↻ Play Again";
      if (overlay) overlay.hidden = false;
      window.futureTechSfx?.("wrong");
    };

    const startRun = () => {
      score = 0; shields = 3; wave = 1; spawnTick = 0;
      entities = []; lasers = []; sparks = [];
      running = true;
      if (overlay) overlay.hidden = true;
      syncHud();
      window.futureTechSfx?.("holo");
    };
    startBtn.addEventListener("click", startRun);

    const zapAt = (x, y) => {
      if (!running) return;
      let hit = null, minD = 42;
      for (const e of entities) {
        const d = Math.hypot(e.x - x, e.y - y);
        if (d < minD) { minD = d; hit = e; }
      }
      lasers.push({ x: hit ? hit.x : x, y: hit ? hit.y : y, life: 10, color: hit?.friendly ? "#fbbf24" : "#38f2ff" });
      if (!hit) { window.futureTechSfx?.("step"); return; }

      entities.splice(entities.indexOf(hit), 1);
      for (let i = 0; i < 8; i++) {
        sparks.push({ x: hit.x, y: hit.y, vx: (Math.random() - 0.5) * 6, vy: (Math.random() - 0.5) * 6, life: 18, color: hit.friendly ? "#fb7185" : "#5af0d2" });
      }
      if (hit.friendly) {
        score = Math.max(0, score - 15);
        window.futureTechSfx?.("wrong");
      } else {
        score += 20;
        wave = 1 + Math.floor(score / 100);
        window.futureTechSfx?.("correct");
        if (score >= 120) window.futureTechUnlock?.("arcade");
      }
      window.futureTechSyncScore?.({ arcade: score });
      syncHud();
    };

    canvas.addEventListener("pointerdown", e => {
      const r = canvas.getBoundingClientRect();
      zapAt(((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H);
    });

    const tick = () => {
      if (activeGame === "firewall" && !document.hidden && ctx) {
        ctx.fillStyle = "#040817";
        ctx.fillRect(0, 0, W, H);

        // Radar rings around central Server Core
        ctx.strokeStyle = "rgba(56, 242, 255, 0.14)";
        ctx.lineWidth = 1;
        [70, 145, 225].forEach(rad => {
          ctx.beginPath(); ctx.arc(CX, CY, rad, 0, Math.PI * 2); ctx.stroke();
        });

        // Central Server Core
        const coreGrad = ctx.createRadialGradient(CX, CY, 6, CX, CY, 38);
        coreGrad.addColorStop(0, "#ffffff");
        coreGrad.addColorStop(0.45, "#38f2ff");
        coreGrad.addColorStop(1, "rgba(56, 242, 255, 0.08)");
        ctx.fillStyle = coreGrad;
        ctx.beginPath(); ctx.arc(CX, CY, 34, 0, Math.PI * 2); ctx.fill();
        ctx.font = "22px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("🖥️", CX, CY);

        if (running) {
          spawnTick++;
          const rate = Math.max(26, 62 - wave * 6);
          if (spawnTick >= rate) {
            spawnTick = 0;
            const edge = Math.floor(Math.random() * 4);
            let ex = 0, ey = 0;
            if (edge === 0) { ex = Math.random() * W; ey = -20; }
            else if (edge === 1) { ex = W + 20; ey = Math.random() * H; }
            else if (edge === 2) { ex = Math.random() * W; ey = H + 20; }
            else { ex = -20; ey = Math.random() * H; }
            const ang = Math.atan2(CY - ey, CX - ex);
            const friendly = Math.random() < 0.22;
            const spd = (1.15 + Math.random() * 0.75 + wave * 0.22) * (friendly ? 0.9 : 1);
            const threatIcons = ["👾", "🦠", "🎣"];
            entities.push({
              x: ex, y: ey,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              friendly,
              icon: friendly ? "📦" : threatIcons[Math.floor(Math.random() * threatIcons.length)]
            });
          }

          for (let i = entities.length - 1; i >= 0; i--) {
            const e = entities[i];
            e.x += e.vx;
            e.y += e.vy;
            if (Math.hypot(e.x - CX, e.y - CY) < 36) {
              entities.splice(i, 1);
              if (e.friendly) {
                score += 10;
                window.futureTechSfx?.("step");
              } else {
                shields--;
                window.futureTechSfx?.("wrong");
                if (shields <= 0) { endRun(); break; }
              }
              syncHud();
            }
          }
        }

        // Draw entities
        for (const e of entities) {
          ctx.fillStyle = e.friendly ? "rgba(90, 240, 210, 0.2)" : "rgba(255, 79, 216, 0.22)";
          ctx.strokeStyle = e.friendly ? "#5af0d2" : "#ff4fd8";
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(e.x, e.y, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.font = "20px sans-serif";
          ctx.fillText(e.icon, e.x, e.y);
        }

        // Lasers
        for (let i = lasers.length - 1; i >= 0; i--) {
          const l = lasers[i];
          l.life--;
          ctx.strokeStyle = l.color;
          ctx.lineWidth = 3;
          ctx.globalAlpha = l.life / 10;
          ctx.beginPath(); ctx.moveTo(CX, CY); ctx.lineTo(l.x, l.y); ctx.stroke();
          ctx.globalAlpha = 1;
          if (l.life <= 0) lasers.splice(i, 1);
        }

        // Sparks
        for (let i = sparks.length - 1; i >= 0; i--) {
          const s = sparks[i];
          s.x += s.vx; s.y += s.vy; s.life--;
          ctx.fillStyle = s.color;
          ctx.globalAlpha = s.life / 18;
          ctx.fillRect(s.x, s.y, 4, 4);
          ctx.globalAlpha = 1;
          if (s.life <= 0) sparks.splice(i, 1);
        }
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  })();

  /* -------------------------------------------------------
     GAME 2: QUANTUM 3D MEMORY MATCH
     ------------------------------------------------------- */
  (() => {
    const grid = document.querySelector("#mem-grid");
    const pairsEl = document.querySelector("#mem-pairs");
    const movesEl = document.querySelector("#mem-moves");
    const timeEl = document.querySelector("#mem-time");
    const statusEl = document.querySelector("#mem-status");
    const restartBtn = document.querySelector("#mem-restart-btn");
    if (!grid) return;

    const icons = ["⚛️", "🛰️", "🤖", "🧠", "⚡", "🛸", "🛡️", "🚀"];
    let first = null, lock = false, pairs = 0, moves = 0, secs = 0, timerId = null;

    const stopTimer = () => { if (timerId) { clearInterval(timerId); timerId = null; } };

    const buildDeck = () => {
      stopTimer();
      first = null; lock = false; pairs = 0; moves = 0; secs = 0;
      if (pairsEl) pairsEl.textContent = "0 / 8";
      if (movesEl) movesEl.textContent = "0";
      if (timeEl) timeEl.textContent = "0s";
      if (statusEl) statusEl.textContent = "Tap any two holographic cards to flip them in 3D and find all 8 tech pairs!";

      const deck = [...icons, ...icons];
      for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
      }

      grid.replaceChildren(...deck.map((emoji, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "mem-card";
        btn.dataset.icon = emoji;
        btn.setAttribute("aria-label", `Hidden quantum card ${idx + 1}`);
        btn.innerHTML = `<div class="mem-card-inner"><div class="mem-face mem-front">?</div><div class="mem-face mem-back">${emoji}</div></div>`;
        btn.addEventListener("click", () => {
          if (lock || btn.classList.contains("is-open") || btn.classList.contains("is-matched")) return;
          if (!timerId) {
            timerId = window.setInterval(() => {
              secs++;
              if (timeEl) timeEl.textContent = `${secs}s`;
            }, 1000);
          }
          btn.classList.add("is-open");
          window.futureTechSfx?.("holo");

          if (!first) {
            first = btn;
            return;
          }
          moves++;
          if (movesEl) movesEl.textContent = String(moves);

          if (first.dataset.icon === btn.dataset.icon) {
            first.classList.add("is-matched");
            btn.classList.add("is-matched");
            first = null;
            pairs++;
            if (pairsEl) pairsEl.textContent = `${pairs} / 8`;
            window.futureTechSfx?.("correct");
            if (pairs === 8) {
              stopTimer();
              const pts = Math.max(80, 320 - moves * 8 - secs);
              if (statusEl) statusEl.textContent = `🎉 Quantum Memory Cleared in ${moves} moves (${secs}s) · +${pts} Arcade PTS!`;
              window.futureTechSfx?.("win");
              window.futureTechUnlock?.("arcade");
              window.futureTechSyncScore?.({ arcade: pts });
              window.futureTechConfetti?.();
            }
          } else {
            lock = true;
            const prev = first;
            first = null;
            window.setTimeout(() => {
              prev.classList.remove("is-open");
              btn.classList.remove("is-open");
              lock = false;
            }, 680);
          }
        });
        return btn;
      }));
    };

    restartBtn?.addEventListener("click", buildDeck);
    buildDeck();
  })();

  /* -------------------------------------------------------
     GAME 3: BINARY SPEED BLITZ (45 SECONDS)
     ------------------------------------------------------- */
  (() => {
    const targetEl = document.querySelector("#bin-target");
    const currentEl = document.querySelector("#bin-current");
    const currentBox = currentEl?.closest(".bin-box-current");
    const switches = [...document.querySelectorAll(".bin-bit-btn")];
    const startBtn = document.querySelector("#bin-start-btn");
    const clearBtn = document.querySelector("#bin-clear-btn");
    const scoreEl = document.querySelector("#bin-score");
    const streakEl = document.querySelector("#bin-streak");
    const timerEl = document.querySelector("#bin-timer");
    const bestEl = document.querySelector("#bin-best");
    const statusEl = document.querySelector("#bin-status");
    if (!switches.length || !startBtn) return;

    let running = false, target = 13, score = 0, streak = 0, left = 45, timerId = null;
    let best = 0;
    try { best = Number(localStorage.getItem("ft-arcade-bin-best") || "0"); } catch { /* ignore */ }
    if (bestEl) bestEl.textContent = String(best);

    const clearBits = () => {
      switches.forEach(b => {
        b.classList.remove("is-on");
        b.setAttribute("aria-pressed", "false");
        const st = b.querySelector("strong");
        if (st) st.textContent = "0";
      });
      if (currentEl) currentEl.textContent = "0";
      currentBox?.classList.remove("is-match");
    };

    const nextTarget = () => {
      let n = target;
      while (n === target) n = 1 + Math.floor(Math.random() * 31);
      target = n;
      if (targetEl) targetEl.textContent = String(target);
      clearBits();
    };

    const evaluateSum = () => {
      const sum = switches.reduce((acc, b) => acc + (b.classList.contains("is-on") ? Number(b.dataset.bit) : 0), 0);
      if (currentEl) currentEl.textContent = String(sum);
      const matched = sum === target;
      currentBox?.classList.toggle("is-match", matched);
      if (matched) {
        if (running) {
          streak++;
          score += 20 + Math.min(30, streak * 5);
          if (scoreEl) scoreEl.textContent = String(score);
          if (streakEl) streakEl.textContent = String(streak);
          if (score >= 100) window.futureTechUnlock?.("arcade");
          window.futureTechSyncScore?.({ arcade: score });
          if (statusEl) statusEl.textContent = `⚡ Exact binary match for ${target}! Streak ×${streak}!`;
        } else if (statusEl) {
          statusEl.textContent = `✅ Nice practice match for ${target}! Press Start 45s Binary Blitz to play for score!`;
        }
        window.futureTechSfx?.("correct");
        window.setTimeout(nextTarget, 280);
      }
    };

    switches.forEach(btn => btn.addEventListener("click", () => {
      const on = btn.classList.toggle("is-on");
      btn.setAttribute("aria-pressed", String(on));
      const st = btn.querySelector("strong");
      if (st) st.textContent = on ? "1" : "0";
      window.futureTechSfx?.("step");
      evaluateSum();
    }));

    clearBtn?.addEventListener("click", clearBits);

    startBtn.addEventListener("click", () => {
      if (timerId) clearInterval(timerId);
      running = true; score = 0; streak = 0; left = 45;
      if (scoreEl) scoreEl.textContent = "0";
      if (streakEl) streakEl.textContent = "0";
      if (timerEl) timerEl.textContent = "45s";
      startBtn.textContent = "↻ Restart Blitz";
      if (statusEl) statusEl.textContent = "Go! Match as many binary numbers as you can in 45 seconds!";
      nextTarget();
      window.futureTechSfx?.("holo");

      timerId = window.setInterval(() => {
        left--;
        if (timerEl) timerEl.textContent = `${left}s`;
        if (left <= 0) {
          clearInterval(timerId);
          timerId = null;
          running = false;
          if (score > best) {
            best = score;
            try { localStorage.setItem("ft-arcade-bin-best", String(best)); } catch { /* ignore */ }
            if (bestEl) bestEl.textContent = String(best);
          }
          if (statusEl) statusEl.textContent = `⏱️ Time's up! Final Binary Blitz score: ${score} PTS!`;
          window.futureTechSfx?.("win");
        }
      }, 1000);
    });
  })();

  /* -------------------------------------------------------
     GAME 4: LUNAR PRECISION LANDER
     ------------------------------------------------------- */
  (() => {
    const canvas = document.querySelector("#lnd-canvas");
    const overlay = document.querySelector("#lnd-overlay");
    const titleEl = document.querySelector("#lnd-overlay-title");
    const copyEl = document.querySelector("#lnd-overlay-copy");
    const startBtn = document.querySelector("#lnd-start-btn");
    const fuelEl = document.querySelector("#lnd-fuel");
    const speedEl = document.querySelector("#lnd-speed");
    const winsEl = document.querySelector("#lnd-wins");
    const leftBtn = document.querySelector("#lnd-left-btn");
    const rightBtn = document.querySelector("#lnd-right-btn");
    const thrustBtn = document.querySelector("#lnd-thrust-btn");
    if (!canvas || !startBtn) return;

    const ctx = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;
    const PAD_Y = H - 46;

    let running = false, wins = 0;
    let padX = 440, padW = 126;
    let ship = { x: 220, y: 55, vx: 0.9, vy: 0, fuel: 100 };
    let ctrl = { left: false, right: false, thrust: false };

    const resetShip = () => {
      padX = 180 + Math.random() * (W - 360);
      ship = { x: 160 + Math.random() * (W - 320), y: 50, vx: (Math.random() - 0.5) * 1.4, vy: 0, fuel: 100 };
      running = true;
      if (overlay) overlay.hidden = true;
      window.futureTechSfx?.("holo");
    };
    startBtn.addEventListener("click", resetShip);

    window.addEventListener("keydown", e => {
      if (!running || activeGame !== "lander") return;
      if (e.key === "ArrowUp" || e.code === "Space" || e.key.toLowerCase() === "w") { e.preventDefault(); ctrl.thrust = true; }
      if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") ctrl.left = true;
      if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") ctrl.right = true;
    });
    window.addEventListener("keyup", e => {
      if (e.key === "ArrowUp" || e.code === "Space" || e.key.toLowerCase() === "w") ctrl.thrust = false;
      if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") ctrl.left = false;
      if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") ctrl.right = false;
    });

    const bindHold = (btn, key) => {
      if (!btn) return;
      btn.addEventListener("pointerdown", e => { e.preventDefault(); ctrl[key] = true; });
      const off = () => { ctrl[key] = false; };
      btn.addEventListener("pointerup", off);
      btn.addEventListener("pointerleave", off);
      btn.addEventListener("pointercancel", off);
    };
    bindHold(leftBtn, "left");
    bindHold(rightBtn, "right");
    bindHold(thrustBtn, "thrust");

    const finishLanding = (success, msg) => {
      running = false;
      ctrl = { left: false, right: false, thrust: false };
      if (success) {
        wins++;
        if (winsEl) winsEl.textContent = String(wins);
        window.futureTechSfx?.("win");
        window.futureTechUnlock?.("arcade");
        window.futureTechSyncScore?.({ arcade: 150 + Math.round(ship.fuel) });
      } else {
        window.futureTechSfx?.("wrong");
      }
      if (titleEl) titleEl.textContent = success ? "🎉 Soft Lunar Touchdown!" : "💥 Hard Impact!";
      if (copyEl) copyEl.textContent = msg;
      startBtn.textContent = success ? "🚀 Next Landing Pad" : "↻ Retry Descent";
      if (overlay) overlay.hidden = false;
    };

    const loop = () => {
      if (activeGame === "lander" && !document.hidden && ctx) {
        ctx.fillStyle = "#040714";
        ctx.fillRect(0, 0, W, H);

        // Starfield
        ctx.fillStyle = "rgba(255,255,255,0.5)";
        for (let i = 0; i < 40; i++) ctx.fillRect((i * 83) % W, (i * 47) % (H - 70), 1.5, 1.5);

        // Lunar Ground + Landing Pad
        ctx.fillStyle = "#19213a";
        ctx.fillRect(0, PAD_Y, W, H - PAD_Y);
        ctx.fillStyle = "#38f2ff";
        ctx.shadowColor = "#38f2ff";
        ctx.shadowBlur = 14;
        ctx.fillRect(padX - padW / 2, PAD_Y - 4, padW, 7);
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#7ef7ff";
        ctx.font = "700 11px monospace";
        ctx.textAlign = "center";
        ctx.fillText("PAD 39X", padX, PAD_Y + 22);

        if (running) {
          // Gentle Moon gravity
          ship.vy += 0.045;
          if (ctrl.thrust && ship.fuel > 0) {
            ship.vy -= 0.115;
            ship.fuel = Math.max(0, ship.fuel - 0.36);
          }
          if (ctrl.left && ship.fuel > 0) {
            ship.vx -= 0.06;
            ship.fuel = Math.max(0, ship.fuel - 0.12);
          }
          if (ctrl.right && ship.fuel > 0) {
            ship.vx += 0.06;
            ship.fuel = Math.max(0, ship.fuel - 0.12);
          }
          ship.x = Math.max(24, Math.min(W - 24, ship.x + ship.vx));
          ship.y += ship.vy;
          if (ship.y < 20) { ship.y = 20; ship.vy = Math.max(0, ship.vy); }

          if (fuelEl) fuelEl.textContent = `${Math.round(ship.fuel)}%`;
          if (speedEl) speedEl.textContent = `${Math.abs(ship.vy).toFixed(1)} m/s`;

          if (ship.y + 18 >= PAD_Y) {
            const onPad = Math.abs(ship.x - padX) <= padW / 2 - 8;
            const soft = ship.vy <= 2.4 && Math.abs(ship.vx) <= 1.8;
            if (onPad && soft) {
              finishLanding(true, `Perfect touchdown at ${ship.vy.toFixed(1)} m/s with ${Math.round(ship.fuel)}% fuel remaining!`);
            } else if (!onPad) {
              finishLanding(false, "You missed the glowing cyan landing pad! Steer with ← / → above Pad 39X.");
            } else {
              finishLanding(false, `Touchdown speed was ${ship.vy.toFixed(1)} m/s (needs < 2.4 m/s). Burn the main thruster earlier!`);
            }
          }
        }

        // Draw SELENE Lander Craft
        ctx.save();
        ctx.translate(ship.x, ship.y);
        if (running && ctrl.thrust && ship.fuel > 0) {
          ctx.fillStyle = "#fbbf24";
          ctx.beginPath();
          ctx.moveTo(-8, 12); ctx.lineTo(0, 26 + Math.random() * 12); ctx.lineTo(8, 12);
          ctx.closePath(); ctx.fill();
        }
        // Landing legs
        ctx.strokeStyle = "#93a7d1";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-10, 10); ctx.lineTo(-17, 18);
        ctx.moveTo(10, 10); ctx.lineTo(17, 18);
        ctx.stroke();
        // Capsule body
        ctx.fillStyle = "#eaf4ff";
        ctx.strokeStyle = "#38f2ff";
        ctx.beginPath();
        ctx.moveTo(0, -16); ctx.lineTo(13, 10); ctx.lineTo(-13, 10);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  })();

  /* -------------------------------------------------------
     GAME 5: CYBER NEON SNAKE
     ------------------------------------------------------- */
  (() => {
    const canvas = document.querySelector("#snk-canvas");
    const overlay = document.querySelector("#snk-overlay");
    const titleEl = document.querySelector("#snk-overlay-title");
    const copyEl = document.querySelector("#snk-overlay-copy");
    const startBtn = document.querySelector("#snk-start-btn");
    const scoreEl = document.querySelector("#snk-score");
    const lenEl = document.querySelector("#snk-len");
    const bestEl = document.querySelector("#snk-best");
    const dpadBtns = [...document.querySelectorAll("[data-snk-dir]")];
    if (!canvas || !startBtn) return;

    const ctx = canvas.getContext("2d");
    const CELL = 24;
    const COLS = Math.floor(canvas.width / CELL);
    const ROWS = Math.floor(canvas.height / CELL);

    let running = false, score = 0, tickTimer = null;
    let best = 0;
    try { best = Number(localStorage.getItem("ft-arcade-snk-best") || "0"); } catch { /* ignore */ }
    if (bestEl) bestEl.textContent = String(best);

    let snake = [];
    let dir = { x: 1, y: 0 };
    let nextDir = { x: 1, y: 0 };
    let food = { x: 12, y: 7 };

    const placeFood = () => {
      for (let tries = 0; tries < 80; tries++) {
        const fx = Math.floor(Math.random() * COLS);
        const fy = Math.floor(Math.random() * ROWS);
        if (!snake.some(s => s.x === fx && s.y === fy)) {
          food = { x: fx, y: fy };
          return;
        }
      }
    };

    const draw = () => {
      if (!ctx) return;
      ctx.fillStyle = "#040714";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Subtle neon grid
      ctx.strokeStyle = "rgba(56, 242, 255, 0.06)";
      ctx.lineWidth = 1;
      for (let x = 0; x <= canvas.width; x += CELL) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
      }
      for (let y = 0; y <= canvas.height; y += CELL) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
      }

      // Glowing Data Chip food
      ctx.fillStyle = "#ff4fd8";
      ctx.shadowColor = "#ff4fd8";
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(food.x * CELL + CELL / 2, food.y * CELL + CELL / 2, CELL * 0.36, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Snake segments
      snake.forEach((seg, idx) => {
        ctx.fillStyle = idx === 0 ? "#5af0d2" : "#38f2ff";
        ctx.globalAlpha = Math.max(0.45, 1 - idx * 0.025);
        ctx.fillRect(seg.x * CELL + 2, seg.y * CELL + 2, CELL - 4, CELL - 4);
      });
      ctx.globalAlpha = 1;
    };

    const stopSnake = () => {
      running = false;
      if (tickTimer) { clearInterval(tickTimer); tickTimer = null; }
      if (score > best) {
        best = score;
        try { localStorage.setItem("ft-arcade-snk-best", String(best)); } catch { /* ignore */ }
        if (bestEl) bestEl.textContent = String(best);
      }
      window.futureTechSyncScore?.({ arcade: score * 15 });
      if (titleEl) titleEl.textContent = `Run Over · ${score} Data Chips!`;
      if (copyEl) copyEl.textContent = score >= 6
        ? "🎮 Awesome reflexes! Arcade Champion badge unlocked!"
        : "Collect 6+ Data Chips to unlock the Arcade Champion badge!";
      startBtn.textContent = "↻ Play Again";
      if (overlay) overlay.hidden = false;
      window.futureTechSfx?.("wrong");
    };

    const step = () => {
      if (!running || activeGame !== "snake" || document.hidden) return;
      dir = nextDir;
      const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
      if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS || snake.some(s => s.x === head.x && s.y === head.y)) {
        stopSnake();
        return;
      }
      snake.unshift(head);
      if (head.x === food.x && head.y === food.y) {
        score++;
        if (scoreEl) scoreEl.textContent = String(score);
        if (lenEl) lenEl.textContent = String(snake.length);
        window.futureTechSfx?.("correct");
        if (score >= 6) window.futureTechUnlock?.("arcade");
        placeFood();
      } else {
        snake.pop();
      }
      draw();
    };

    const setDir = d => {
      if (d === "up" && dir.y !== 1) nextDir = { x: 0, y: -1 };
      else if (d === "down" && dir.y !== -1) nextDir = { x: 0, y: 1 };
      else if (d === "left" && dir.x !== 1) nextDir = { x: -1, y: 0 };
      else if (d === "right" && dir.x !== -1) nextDir = { x: 1, y: 0 };
    };

    dpadBtns.forEach(btn => btn.addEventListener("click", () => setDir(btn.dataset.snkDir)));
    window.addEventListener("keydown", e => {
      if (!running || activeGame !== "snake") return;
      const k = e.key.toLowerCase();
      if (e.key === "ArrowUp" || k === "w") { e.preventDefault(); setDir("up"); }
      else if (e.key === "ArrowDown" || k === "s") { e.preventDefault(); setDir("down"); }
      else if (e.key === "ArrowLeft" || k === "a") { e.preventDefault(); setDir("left"); }
      else if (e.key === "ArrowRight" || k === "d") { e.preventDefault(); setDir("right"); }
    });

    startBtn.addEventListener("click", () => {
      if (tickTimer) clearInterval(tickTimer);
      score = 0;
      snake = [{ x: 8, y: 7 }, { x: 7, y: 7 }, { x: 6, y: 7 }, { x: 5, y: 7 }];
      dir = { x: 1, y: 0 };
      nextDir = { x: 1, y: 0 };
      placeFood();
      running = true;
      if (overlay) overlay.hidden = true;
      if (scoreEl) scoreEl.textContent = "0";
      if (lenEl) lenEl.textContent = "4";
      draw();
      window.futureTechSfx?.("holo");
      tickTimer = window.setInterval(step, 125);
    });
    draw();
  })();
}
