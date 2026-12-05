// Small interactions keep the page friendly and easy to explore.
(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pickFridayVoice = voices => {
    const english = voices.filter(voice => voice.lang.toLowerCase().startsWith("en-"));
    const feminineName = /female|woman|samantha|ava|victoria|karen|serena|zira|tessa|moira|veena|heera|aria|jenny|susan|siri|nicky|fiona|kate|sara|allison/i;
    return english.find(voice => voice.lang.toLowerCase() === "en-in" && feminineName.test(voice.name))
      || english.find(voice => feminineName.test(voice.name))
      || english.find(voice => voice.lang.toLowerCase() === "en-in")
      || english.find(voice => voice.default)
      || english[0]
      || voices.find(voice => voice.default);
  };
  const siteVoiceButton = document.querySelector("#site-voice-toggle");
  const siteVoiceStatus = document.querySelector("#site-voice-status");
  const BrowserSpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (siteVoiceButton && siteVoiceStatus) {
    if (!BrowserSpeechRecognition) {
      siteVoiceButton.disabled = true;
      siteVoiceStatus.textContent = "Voice control is not supported in this browser. Use the website menu instead.";
    } else {
      const voiceRecognition = new BrowserSpeechRecognition();
      voiceRecognition.lang = "en-IN";
      voiceRecognition.continuous = true;
      voiceRecognition.interimResults = false;
      voiceRecognition.maxAlternatives = 1;
      let voiceControlActive = false;
      const voiceTargets = [
        ["home", ["home", "top", "start"]], ["ai", ["ai", "artificial intelligence"]],
        ["jarvis", ["jarvis"]], ["robots", ["robots", "robot"]],
        ["robot-studio", ["robot studio", "build a robot"]], ["cities", ["space", "earth", "cities"]],
        ["timeline", ["timeline", "history"]], ["impact", ["impact"]],
        ["tech-quiz", ["quiz", "tech quiz"]], ["missions", ["missions", "mission"]],
        ["idea-lab", ["idea lab", "ideas"]], ["path-finder", ["path finder", "careers"]], ["future", ["future", "closing"]]
      ];
      const clean = text => text.toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
      const goTo = id => {
        const target = document.getElementById(id);
        if (!target) return false;
        target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
        history.replaceState(null, "", `#${id}`);
        siteVoiceStatus.textContent = `Going to ${id === "tech-quiz" ? "the quiz" : id.replaceAll("-", " ")}.`;
        return true;
      };
      voiceRecognition.onstart = () => {
        siteVoiceButton.classList.add("is-listening");
        siteVoiceButton.setAttribute("aria-pressed", "true");
        siteVoiceButton.setAttribute("aria-label", "Stop voice control");
        siteVoiceStatus.textContent = "Voice control is on. Say commands any time; click Stop voice control when finished.";
      };
      voiceRecognition.onresult = event => {
        const command = clean(event.results[event.results.length - 1]?.[0]?.transcript || "");
        const handPanel = document.querySelector("#hand-control-panel");
        const handToggle = document.querySelector("#hand-control-toggle");
        const handClose = document.querySelector("#hand-control-close");
        if (/\b(open hand controls|show hand controls|hand controls)\b/.test(command)) {
          if (handPanel?.hidden) handToggle?.click();
          siteVoiceStatus.textContent = "Hand controls are open. Choose Enable camera controls and allow camera access."; return;
        }
        if (/\b(close hand controls|hide hand controls)\b/.test(command)) {
          if (handPanel && !handPanel.hidden) handClose?.click();
          siteVoiceStatus.textContent = "Hand controls are closed."; return;
        }
        const fridayToggle = document.querySelector("#friday-toggle");
        const fridayPanel = document.querySelector("#friday-panel");
        const fridayTourStart = document.querySelector("#friday-tour-start");
        const fridayTourNext = document.querySelector("#friday-tour-next");
        const fridayTourPrev = document.querySelector("#friday-tour-prev");
        const fridayTourReplay = document.querySelector("#friday-tour-replay");
        const fridayTourEnd = document.querySelector("#friday-tour-end");
        if (/\b(open friday|show friday|friday open)\b/.test(command)) {
          if (fridayPanel?.hidden) fridayToggle?.click();
          siteVoiceStatus.textContent = "Friday is open."; return;
        }
        if (/\b(hide friday|close friday)\b/.test(command)) {
          if (fridayPanel && !fridayPanel.hidden) fridayToggle?.click();
          siteVoiceStatus.textContent = "Friday is hidden."; return;
        }
        if (/\b(start friday presentation|start presentation|friday present)\b/.test(command)) {
          if (fridayTourStart && !fridayTourStart.hidden) fridayTourStart.click();
          else siteVoiceStatus.textContent = "Friday is already presenting. Say next stop to continue.";
          return;
        }
        if (/\b(next stop|friday next|next section)\b/.test(command)) {
          if (fridayTourNext && !fridayTourNext.closest(".friday-tour-controls")?.hidden) fridayTourNext.click();
          else siteVoiceStatus.textContent = "Say start presentation to begin Friday’s tour.";
          return;
        }
        if (/\b(previous stop|go back|friday back)\b/.test(command)) {
          if (fridayTourPrev && !fridayTourPrev.closest(".friday-tour-controls")?.hidden && !fridayTourPrev.disabled) fridayTourPrev.click();
          else siteVoiceStatus.textContent = "There is no earlier stop. Say start presentation to begin Friday’s tour.";
          return;
        }
        if (/\b(repeat stop|friday repeat|repeat that)\b/.test(command)) {
          if (fridayTourReplay && !fridayTourReplay.closest(".friday-tour-controls")?.hidden) fridayTourReplay.click();
          else siteVoiceStatus.textContent = "Start Friday’s presentation first, then say repeat stop.";
          return;
        }
        if (/\b(stop friday|end presentation|stop presentation)\b/.test(command)) {
          if (fridayTourEnd && !fridayTourEnd.closest(".friday-tour-controls")?.hidden) fridayTourEnd.click();
          else if (fridayPanel && !fridayPanel.hidden) fridayToggle?.click();
          siteVoiceStatus.textContent = "Friday’s presentation stopped."; return;
        }
        if (/\b(scroll down|go down|move down)\b/.test(command)) {
          window.scrollBy({ top: Math.max(350, window.innerHeight * .75), behavior: reducedMotion ? "auto" : "smooth" });
          siteVoiceStatus.textContent = "Scrolling down."; return;
        }
        if (/\b(scroll up|go up|move up)\b/.test(command)) {
          window.scrollBy({ top: -Math.max(350, window.innerHeight * .75), behavior: reducedMotion ? "auto" : "smooth" });
          siteVoiceStatus.textContent = "Scrolling up."; return;
        }
        if (/\b(dark mode|turn dark|switch to dark)\b/.test(command)) {
          if (document.documentElement.dataset.theme !== "dark") document.querySelector("#theme-toggle")?.click();
          siteVoiceStatus.textContent = "Dark mode is on."; return;
        }
        if (/\b(light mode|turn light|switch to light)\b/.test(command)) {
          if (document.documentElement.dataset.theme === "dark") document.querySelector("#theme-toggle")?.click();
          siteVoiceStatus.textContent = "Light mode is on."; return;
        }
        if (/\b(open menu|show menu)\b/.test(command)) {
          const menu = document.querySelector("#nav-links");
          if (menu && !menu.classList.contains("is-open")) document.querySelector(".menu-toggle")?.click();
          siteVoiceStatus.textContent = "Navigation menu opened."; return;
        }
        if (/\b(close menu|hide menu)\b/.test(command)) {
          const menu = document.querySelector("#nav-links");
          if (menu?.classList.contains("is-open")) document.querySelector(".menu-toggle")?.click();
          siteVoiceStatus.textContent = "Navigation menu closed."; return;
        }
        const match = voiceTargets.find(([id, aliases]) => aliases.some(alias => command === alias || command === `go to ${alias}` || command === `open ${alias}`));
        if (match && goTo(match[0])) return;
        siteVoiceStatus.textContent = `I heard “${command}”. Try “go to robots,” “scroll down,” or “dark mode.”`;
      };
      voiceRecognition.onerror = event => {
        if (event.error === "not-allowed" || event.error === "service-not-allowed") {
          voiceControlActive = false;
          siteVoiceStatus.textContent = "Microphone access was blocked. Allow it in browser settings, then start voice control again.";
        } else if (event.error !== "no-speech") {
          siteVoiceStatus.textContent = "Voice recognition had a problem. You can still use the menus and buttons.";
        }
      };
      voiceRecognition.onend = () => {
        if (voiceControlActive) {
          window.setTimeout(() => {
            if (!voiceControlActive) return;
            try { voiceRecognition.start(); }
            catch { siteVoiceStatus.textContent = "Reconnecting to the microphone…"; }
          }, 250);
          return;
        }
        siteVoiceButton.classList.remove("is-listening");
        siteVoiceButton.setAttribute("aria-pressed", "false");
        siteVoiceButton.setAttribute("aria-label", "Start voice control");
      };
      siteVoiceButton.addEventListener("click", () => {
        if (voiceControlActive) {
          voiceControlActive = false;
          try { voiceRecognition.stop(); } catch { /* Recognition already ended. */ }
          siteVoiceStatus.textContent = "Voice control stopped.";
        } else {
          voiceControlActive = true;
          siteVoiceButton.setAttribute("aria-label", "Stop voice control");
          siteVoiceStatus.textContent = "Starting voice control…";
          try { voiceRecognition.start(); }
          catch {
            voiceControlActive = false;
            siteVoiceButton.setAttribute("aria-label", "Start voice control");
            siteVoiceStatus.textContent = "Voice control is starting. Please wait and try again.";
          }
        }
      });
    }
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
        document.querySelector("#friday-widget")?.classList.toggle("is-speaking", speaking);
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
        const englishVoice = pickFridayVoice(speech.getVoices());
        utterance.lang = englishVoice?.lang || "en-IN";
        if (englishVoice) utterance.voice = englishVoice;
        utterance.rate = .96;
        utterance.pitch = 1.18;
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
    portalLaunch.addEventListener("click", () => portal.showModal());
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
      fridayWidget?.classList.remove("is-speaking");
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
      const voice = pickFridayVoice(tourSpeech.getVoices());
      utterance.lang = voice?.lang || "en-IN";
      if (voice) utterance.voice = voice;
      utterance.rate = .96;
      utterance.pitch = 1.18;
      tourUtterance = utterance;
      utterance.onstart = () => {
        if (tourUtterance === utterance) {
          fridayWidget?.classList.add("is-speaking");
          tourReplay.setAttribute("aria-pressed", "true");
          tourReplay.textContent = "■ Stop Friday";
          tourStatus.textContent = "Friday is presenting this section.";
        }
      };
      utterance.onend = () => {
        if (tourUtterance === utterance) {
          tourUtterance = null;
          fridayWidget?.classList.remove("is-speaking");
          tourReplay.setAttribute("aria-pressed", "false");
          tourReplay.textContent = "↻ Hear this stop again";
          tourStatus.textContent = "Ready for the next stop?";
        }
      };
      utterance.onerror = event => {
        if (tourUtterance !== utterance) return;
        tourUtterance = null;
        fridayWidget?.classList.remove("is-speaking");
        tourReplay.setAttribute("aria-pressed", "false");
        tourReplay.textContent = "🔊 Hear this stop";
        tourStatus.textContent = event.error === "not-allowed" ? "Tap Hear this stop to let Friday speak." : "Friday could not speak this stop. You can read the caption above.";
      };
      try {
        tourSpeech.speak(utterance);
      } catch {
        tourUtterance = null;
        fridayWidget?.classList.remove("is-speaking");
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
    themeColorMeta.setAttribute("content", isDark ? "#070B24" : "#f3f5f1");
  };
  try {
    setTheme(localStorage.getItem("future-tech-theme") === "dark" ? "dark" : "light");
  } catch {
    setTheme("light");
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
    try { localStorage.setItem("future-tech-theme", theme); } catch { /* Theme still switches for this visit. */ }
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
      updateCertificateName();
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

  // Add a brief light-trail while the visitor scrolls downward.
  let previousScrollY = window.scrollY;
  let scrollFlowTimer = null;
  window.addEventListener("scroll", () => {
    const currentScrollY = window.scrollY;
    if (!reducedMotion && currentScrollY > previousScrollY + 1) {
      document.body.classList.add("is-scroll-down");
      window.clearTimeout(scrollFlowTimer);
      scrollFlowTimer = window.setTimeout(() => document.body.classList.remove("is-scroll-down"), 180);
    } else if (currentScrollY < previousScrollY - 1) {
      document.body.classList.remove("is-scroll-down");
      window.clearTimeout(scrollFlowTimer);
    }
    previousScrollY = currentScrollY;
  }, { passive: true });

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
  const sectionMoods = { home: "explore", ai: "create", jarvis: "create", robots: "robot", "robot-studio": "robot", cities: "dream", timeline: "create", impact: "dream", "tech-quiz": "create", missions: "create", "idea-lab": "create", "path-finder": "explore", future: "explore", "thank-you": "dream" };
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

  // Mouse tilt is off on touch screens and when motion is reduced.
  if (!reducedMotion && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.querySelectorAll(".tilt-card").forEach(card => {
      card.addEventListener("pointermove", event => {
        const bounds = card.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - 0.5;
        const y = (event.clientY - bounds.top) / bounds.height - 0.5;
        const tiltX = Math.max(-8, Math.min(8, -y * 16));
        const tiltY = Math.max(-8, Math.min(8, x * 16));
        card.style.transform = `perspective(900px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-3px)`;
      });
      card.addEventListener("pointerleave", () => { card.style.transform = ""; });
    });
  }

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
})();

async function setupHandControls() {
  const toggle = document.querySelector("#hand-control-toggle");
  const panel = document.querySelector("#hand-control-panel");
  const close = document.querySelector("#hand-control-close");
  const start = document.querySelector("#hand-control-start");
  const stop = document.querySelector("#hand-control-stop");
  const video = document.querySelector("#hand-control-video");
  const cursor = document.querySelector("#hand-control-cursor");
  const status = document.querySelector("#hand-control-status");
  const label = document.querySelector("#hand-control-label");
  if (!toggle || !panel || !start || !stop || !video || !cursor || !status) return;

  let stream = null;
  let landmarker = null;
  let frameId = 0;
  let session = 0;
  let running = false;
  const setPanel = open => {
    panel.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
  };
  const stopControls = message => {
    session++;
    running = false;
    if (frameId) cancelAnimationFrame(frameId);
    frameId = 0;
    stream?.getTracks().forEach(track => track.stop());
    stream = null;
    if (landmarker) {
      try { landmarker.close(); } catch { /* The browser may already have released the task. */ }
      landmarker = null;
    }
    video.srcObject = null;
    video.hidden = true;
    cursor.hidden = true;
    cursor.classList.remove("is-pinching", "is-positioned");
    toggle.setAttribute("aria-pressed", "false");
    toggle.classList.remove("is-active");
    if (label) label.textContent = "Hand controls";
    start.hidden = false;
    start.disabled = false;
    stop.hidden = true;
    status.textContent = message || "Camera is off. Your regular mouse and keyboard still work.";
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

  start.addEventListener("click", async () => {
    const currentSession = ++session;
    start.disabled = true;
    status.textContent = "Requesting camera access…";
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("secure-context");
      const camera = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } } });
      if (currentSession !== session) { camera.getTracks().forEach(track => track.stop()); return; }
      stream = camera;
      video.srcObject = stream;
      video.hidden = false;
      await video.play();
      stop.hidden = false;
      status.textContent = "Loading the on-device hand tracker…";
      const { FilesetResolver, HandLandmarker } = await import("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/vision_bundle.mjs");
      const vision = await FilesetResolver.forVisionTasks("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm");
      const options = { baseOptions: { modelAssetPath: "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task", delegate: "GPU" }, runningMode: "VIDEO", numHands: 1, minHandDetectionConfidence: .55, minTrackingConfidence: .5 };
      try { landmarker = await HandLandmarker.createFromOptions(vision, options); }
      catch { landmarker = await HandLandmarker.createFromOptions(vision, { ...options, baseOptions: { ...options.baseOptions, delegate: "CPU" } }); }
      if (currentSession !== session) { landmarker.close(); landmarker = null; return; }
      running = true;
      toggle.setAttribute("aria-pressed", "true");
      toggle.classList.add("is-active");
      if (label) label.textContent = "Hands on · close to stop";
      status.textContent = "Ready. Show one hand; move your index finger to guide the cursor.";

      let lastVideoTime = -1;
      let lastInference = 0;
      let lastClick = 0;
      let lastScroll = 0;
      let lastPalmY = null;
      let wasPinching = false;
      let hasSeenHand = false;
      let cursorX = null;
      let cursorY = null;
      let missedHandFrames = 0;
      const detectFrame = () => {
        if (!running || currentSession !== session) return;
        const now = performance.now();
        if (video.readyState >= 2 && video.currentTime !== lastVideoTime && now - lastInference > 50) {
          lastVideoTime = video.currentTime;
          lastInference = now;
          const landmarks = landmarker.detectForVideo(video, now).landmarks?.[0];
          if (landmarks) {
            missedHandFrames = 0;
            const fingertip = landmarks[8];
            const thumbTip = landmarks[4];
            const rawX = Math.max(10, Math.min(innerWidth - 10, (1 - fingertip.x) * innerWidth));
            const rawY = Math.max(10, Math.min(innerHeight - 10, fingertip.y * innerHeight));
            if (cursorX === null) {
              cursorX = rawX;
              cursorY = rawY;
            } else {
              const movement = Math.hypot(rawX - cursorX, rawY - cursorY);
              const responsiveness = Math.min(.78, .34 + movement / 260);
              cursorX += (rawX - cursorX) * responsiveness;
              cursorY += (rawY - cursorY) * responsiveness;
            }
            const x = cursorX;
            const y = cursorY;
            cursor.style.setProperty("--cursor-x", `${x}px`);
            cursor.style.setProperty("--cursor-y", `${y}px`);
            cursor.classList.add("is-positioned");
            cursor.hidden = false;
            if (!hasSeenHand) {
              hasSeenHand = true;
              status.textContent = "Hand found. Pinch to click; sweep an open palm vertically to scroll.";
            }

            const pinchDistance = Math.hypot(fingertip.x - thumbTip.x, fingertip.y - thumbTip.y);
            const pinching = pinchDistance < (wasPinching ? .075 : .055);
            cursor.classList.toggle("is-pinching", pinching);
            if (pinching && !wasPinching && now - lastClick > 500) {
              const target = document.elementFromPoint(x, y)?.closest("button, a, input, textarea, select, summary, [role='button']");
              if (target && !target.disabled) {
                target.click();
                lastClick = now;
                status.textContent = `Clicked ${target.getAttribute("aria-label") || target.textContent.trim().slice(0, 48) || "control"}.`;
              }
            }
            wasPinching = pinching;

            const openPalm = [[8, 6], [12, 10], [16, 14], [20, 18]].filter(([tip, joint]) => landmarks[tip].y < landmarks[joint].y).length >= 3;
            if (openPalm) {
              const palmY = landmarks[9].y;
              if (lastPalmY !== null && now - lastScroll > 260) {
                const delta = palmY - lastPalmY;
                if (Math.abs(delta) > .055) {
                  const direction = Math.sign(delta);
                  const scrollDistance = Math.min(900, Math.max(360, Math.abs(delta) * innerHeight * 3.2));
                  window.scrollBy({ top: direction * scrollDistance, behavior: "smooth" });
                  lastScroll = now;
                  status.textContent = direction > 0 ? "Open-palm swipe: scrolling down." : "Open-palm swipe: scrolling up.";
                }
                lastPalmY = palmY;
              } else if (lastPalmY === null) lastPalmY = palmY;
            } else lastPalmY = null;
          } else {
            missedHandFrames++;
            if (missedHandFrames >= 3) {
              cursor.hidden = true;
              cursor.classList.remove("is-pinching", "is-positioned");
              wasPinching = false;
              lastPalmY = null;
              cursorX = cursorY = null;
              if (hasSeenHand) {
                hasSeenHand = false;
                status.textContent = "Show one hand to the camera to continue.";
              }
            }
          }
        }
        frameId = requestAnimationFrame(detectFrame);
      };
      detectFrame();
    } catch (error) {
      const message = error?.name === "NotAllowedError" || error?.name === "PermissionDeniedError"
        ? "Camera access was denied. Allow it in Edge’s address bar, then try again."
        : error?.name === "NotFoundError"
          ? "No camera was found. You can still use the site with mouse and keyboard."
          : error?.message === "secure-context"
            ? "Camera controls need HTTPS or localhost, plus your permission."
            : "Hand tracking could not load. Check the connection, then try again.";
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
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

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
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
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
    const target = new THREE.Vector3(0, .83, 0);
    camera.lookAt(target);

    const renderOnce = () => renderer.render(scene, camera);
    const animate = () => {
      if (!visible) { frame = null; return; }
      if (!reducedMotion && !dragging) {
        activeRobot.rotation.y += .0035;
        platformRing.rotation.z += .001;
      }
      renderer.render(scene, camera);
      frame = window.requestAnimationFrame(animate);
    };
    const startAnimation = () => { if (frame === null && visible && !reducedMotion) animate(); };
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
        else if (frame !== null) { window.cancelAnimationFrame(frame); frame = null; }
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
