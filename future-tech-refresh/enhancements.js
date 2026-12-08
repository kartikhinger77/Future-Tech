(() => {
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  // Keep display/readability settings with the header tools instead of floating over content.
  const readingTools = $('.access-tools'), navLinks = $('#nav-links');
  if (readingTools && navLinks?.parentElement?.classList.contains('nav')) {
    const panel = $('.access-panel', readingTools);
    const moreTools = document.createElement('details'); moreTools.className = 'nav-tools';
    moreTools.innerHTML = '<summary>Interface controls</summary>';
    ['#sfx-toggle','#cmd-palette-toggle','#remote-toggle','#theme-toggle'].forEach(selector => { const control = $(selector); if (control) moreTools.append(control); });
    panel?.append(moreTools);
    navLinks.after(readingTools);
  }
  const heroSurface = $('.earthrise-sticky');
  if (heroSurface && matchMedia('(pointer:fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let frame = 0;
    heroSurface.addEventListener('pointermove', e => {
      if (document.documentElement.classList.contains('ft-reduce-motion')) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = heroSurface.getBoundingClientRect();
        heroSurface.style.setProperty('--spot-x', `${((e.clientX-rect.left)/rect.width)*100}%`);
        heroSurface.style.setProperty('--spot-y', `${((e.clientY-rect.top)/rect.height)*100}%`);
      });
    }, { passive: true });
    heroSurface.addEventListener('pointerleave', () => { heroSurface.style.setProperty('--spot-x','50%'); heroSurface.style.setProperty('--spot-y','58%'); });
  }
  const safeStore = {
    get(k, fallback = null) { try { return localStorage.getItem(k) ?? fallback; } catch { return fallback; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch {} }
  };

  // A clearer chapter menu and keyboard-friendly, short guided routes.
  const chapterLinks = $$('.chapter-map a');
  const sections = $$('#home, #ai, #neural-tech, #lunar-boarding, #qubit-lab, #mini-arcade, #cyber-lab, #timeline, #passport');
  const updateChapter = () => {
    let active = sections[0];
    for (const section of sections) if (section.getBoundingClientRect().top < innerHeight * .42) active = section;
    chapterLinks.forEach(a => a.classList.toggle('is-current', a.hash === `#${active?.id}`));
  };
  addEventListener('scroll', updateChapter, { passive: true }); updateChapter();

  const routeMap = {
    quick: ['#home', '#ai', '#qubit-lab', '#tech-quiz'],
    play: ['#home', '#mini-arcade', '#rover-game', '#passport'],
    understand: ['#home', '#computer-cycle', '#ai', '#cyber-lab', '#timeline']
  };
  const routeNames = { quick: 'Quick tour', play: 'Play & explore', understand: 'How it works' };
  let activeRoute = '';
  let routeCursor = 0;
  const routeStatus = $('#route-status');
  const routeButtons = $$('.route-start');
  const launchRoute = (key) => {
    activeRoute = key; routeCursor = 0;
    safeStore.set('ft-route', key);
    routeButtons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.route === key)));
    $('#route-controls')?.classList.add('is-visible');
    const label = $('#route-progress-label');
    if (label) label.textContent = `${routeNames[key]} · 1 of ${routeMap[key].length}`;
    routeStatus?.classList.add('is-visible');
    document.querySelector(routeMap[key][0])?.scrollIntoView({ behavior: 'smooth' });
  };
  routeButtons.forEach(b => b.addEventListener('click', () => launchRoute(b.dataset.route)));
  $('#route-next')?.addEventListener('click', () => {
    if (!activeRoute) return;
    if (routeCursor >= routeMap[activeRoute].length - 1) {
      const label = $('#route-progress-label');
      if (label) label.textContent = `${routeNames[activeRoute]} complete ✓`;
      $('#route-status').textContent = 'Route complete — choose another path or keep exploring.';
      activeRoute = ''; $('#route-next').textContent = 'Next stop →'; safeStore.set('ft-route', '');
      return;
    }
    routeCursor += 1;
    const label = $('#route-progress-label');
    if (label) label.textContent = `${routeNames[activeRoute]} · ${routeCursor + 1} of ${routeMap[activeRoute].length}`;
    document.querySelector(routeMap[activeRoute][routeCursor])?.scrollIntoView({ behavior: 'smooth' });
    if (routeCursor === routeMap[activeRoute].length - 1) $('#route-next').textContent = 'Finish route ✓';
  });
  $('#route-stop')?.addEventListener('click', () => {
    activeRoute = ''; $('#route-controls')?.classList.remove('is-visible'); routeStatus?.classList.remove('is-visible');
    $('#route-next').textContent = 'Next stop →'; safeStore.set('ft-route', '');
  });

  // Persist progress for the optional classroom route.
  const passportKey = 'ft-passport-missions';
  const getDone = () => { try { return JSON.parse(safeStore.get(passportKey, '[]')) || []; } catch { return []; } };
  const done = new Set(getDone());
  const updateProgress = () => {
    const count = done.size;
    const total = $$('.mission-check').length;
    const label = $('#field-progress');
    if (label) label.textContent = `${count} / ${total} activities explored`;
    const bar = $('#field-progress-bar'); if (bar) bar.style.width = `${total ? count / total * 100 : 0}%`;
    $$('.mission-check').forEach(b => {
      const checked = done.has(b.dataset.mission);
      b.setAttribute('aria-pressed', String(checked)); b.textContent = checked ? 'Explored ✓' : 'Mark explored';
      b.closest('.field-lab')?.classList.toggle('is-complete', checked);
    });
    safeStore.set(passportKey, JSON.stringify([...done]));
  };
  $$('.mission-check').forEach(b => b.addEventListener('click', () => {
    done.has(b.dataset.mission) ? done.delete(b.dataset.mission) : done.add(b.dataset.mission); updateProgress();
  }));
  updateProgress();

  // AI sorting sandbox, illustrative only.
  const training = $('#training-count');
  const updateTraining = () => {
    if (!training) return;
    const n = Number(training.value);
    $('#training-count-value').textContent = n;
    const confidence = Math.min(96, 53 + n * 3);
    $('#training-confidence').textContent = `${confidence}%`;
    $('#training-confidence-fill').style.width = `${confidence}%`;
    $('#training-note').textContent = n < 8
      ? 'With only a few examples, the model is uncertain. Add varied examples before trusting it.'
      : n < 18 ? 'More examples improve this toy model, but gaps in the examples can still cause unfair errors.'
      : 'This toy score is not a real model result. Test edge cases and check who is missing from the data.';
  };
  training?.addEventListener('input', updateTraining); updateTraining();

  // Decision cards: feedback explains trade-offs rather than declaring a winner.
  $$('.decision-choice').forEach(b => b.addEventListener('click', () => {
    const box = b.closest('.decision-card');
    $$('.decision-choice', box).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    const feedback = $('.decision-feedback', box);
    if (feedback) { feedback.hidden = false; feedback.textContent = b.dataset.feedback; }
    const check = $('.mission-check', box); check?.click();
  }));

  // Quantum probability illustration: repeated random measurements, never a live qubit.
  $('#measure-qubit')?.addEventListener('click', () => {
    const count = Number($('#measurement-count').value || 100);
    let zero = 0; for (let i = 0; i < count; i++) if (Math.random() < .5) zero++;
    const pct = Math.round(zero / count * 100);
    $('#qubit-result').textContent = `In this illustrative run, ${zero} of ${count} outcomes were |0⟩ (${pct}%). Run it again: random samples vary.`;
    $('#qubit-bar-zero').style.width = `${pct}%`; $('#qubit-bar-one').style.width = `${100-pct}%`;
    $('#qubit-lab-extra')?.querySelector('.mission-check')?.click();
  });

  // Robot sensor threshold: show the trade-off between misses and false alarms.
  const threshold = $('#sensor-threshold');
  const updateSensor = () => {
    if (!threshold) return;
    const n = Number(threshold.value);
    $('#threshold-value').textContent = n;
    $('#sensor-output').textContent = n < 35 ? 'Very sensitive: detects faint signals, but triggers more false alarms.' : n > 68 ? 'High threshold: fewer false alarms, but may miss real obstacles.' : 'Balanced setting for this example. Test several readings before choosing.';
    const value = 15 + (n * 1.3); $('#sensor-reading').style.left = `${Math.min(94, value)}%`;
  };
  threshold?.addEventListener('input', updateSensor); updateSensor();

  // Resource budget has explicit, transparent sample values.
  const resources = ['water', 'power', 'oxygen'];
  const updateBudget = () => {
    let used = 0;
    resources.forEach(key => { const el = $(`#budget-${key}`); if (!el) return; const value = Number(el.value); $(`#budget-${key}-value`).textContent = value; used += value; });
    const remaining = 100 - used;
    $('#budget-total').textContent = `${Math.max(0, remaining)} points remaining`;
    $('#budget-total').classList.toggle('is-over', remaining < 0);
    $('#budget-bar').style.width = `${Math.max(0, Math.min(100, used))}%`;
  };
  resources.forEach(key => $(`#budget-${key}`)?.addEventListener('input', updateBudget)); updateBudget();

  // Phishing quiz gives actionable feedback, and never asks for credentials.
  $$('.phish-choice').forEach(b => b.addEventListener('click', () => {
    $$('.phish-choice', b.closest('.field-lab')).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    const answer = $('#phish-feedback');
    const correct = b.dataset.correct === 'true';
    answer.textContent = correct
      ? 'Good catch. Check the sender, unexpected urgency, and where a link really goes. Never enter a password from an email link.'
      : 'That message has warning signs: urgency, a mismatched sender, and an unfamiliar link. Inspect links safely; never type a real password here.';
    answer.className = `field-feedback ${correct ? 'is-good' : 'is-caution'}`;
    $('#phish-lab')?.querySelector('.mission-check')?.click();
  }));

  // Scenario choice cards; expose uncertainty instead of a single prediction.
  $$('.future-choice').forEach(b => b.addEventListener('click', () => {
    $$('.future-choice').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    $('#future-scenario-output').textContent = b.dataset.outcome;
    $('#future-lab')?.querySelector('.mission-check')?.click();
  }));

  $$('.evidence-choice').forEach(b => b.addEventListener('click', () => {
    $$('.evidence-choice', b.closest('.field-lab')).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    $('#evidence-feedback').textContent = b.dataset.answer === 'verify'
      ? 'Good verification habit. Check credible sources and ask what conditions are missing; life-support needs include more than a single energy source.'
      : 'Confidence is not proof. The claim leaves out storage, night-time power, backups, and the details of each life-support system.';
    $('#ai-evidence-lab')?.querySelector('.mission-check')?.click();
  }));
  const updateGrid = () => {
    const supply = Number($('#grid-supply')?.value || 0), storage = Number($('#grid-storage')?.value || 0), demand = Number($('#grid-demand')?.value || 0);
    [['supply',supply],['storage',storage],['demand',demand]].forEach(([key,val]) => { const out = $(`#grid-${key}-value`); if (out) out.textContent = val; });
    const available = Math.min(100, supply + storage * .55), balance = Math.max(0, Math.min(100, available / Math.max(1,demand) * 100));
    $('#grid-balance-fill').style.width = `${balance}%`;
    $('#grid-feedback').textContent = available < demand ? `Shortfall in this toy model: ${Math.round(demand-available)} points. Try shifting demand or storing surplus.` : available > demand + 18 ? 'Surplus in this toy model. Consider storing or sharing excess supply.' : 'Supply roughly meets demand in this simplified snapshot.';
  };
  ['#grid-supply','#grid-storage','#grid-demand'].forEach(sel => $(sel)?.addEventListener('input', updateGrid)); updateGrid();
  const updateSignal = () => {
    const weather = Number($('#weather-level')?.value || 0), pointing = Number($('#pointing-level')?.value || 0);
    $('#weather-value').textContent = weather; $('#pointing-value').textContent = pointing;
    const quality = Math.round(Math.max(0, Math.min(100, (100-weather)*.62 + pointing*.38)));
    $('#signal-strength').textContent = `Signal quality: ${quality}%`; $('#signal-quality-bar').style.width = `${quality}%`;
    $('#signal-feedback').textContent = weather > 65 ? 'Heavy interference in this illustration: optical links may need another route or a fallback.' : pointing < 35 ? 'The beam is poorly aligned in this toy model. Better pointing can improve link quality.' : 'Try increasing interference or reducing precision to compare the trade-offs.';
  };
  ['#weather-level','#pointing-level'].forEach(sel => $(sel)?.addEventListener('input', updateSignal)); updateSignal();
  $$('.neuro-choice').forEach(b => b.addEventListener('click', () => {
    $$('.neuro-choice', b.closest('.field-lab')).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    $('#neuro-feedback').textContent = b.dataset.answer === 'minimal'
      ? 'Safer default: specific opt-in, collect the minimum, explain storage and sharing, provide deletion and a clear off switch.'
      : 'Risky default: raw signals can be sensitive. Avoid vague future use; require explicit consent, purpose limits, and a way to withdraw.';
    $('#neurotech-consent-lab')?.querySelector('.mission-check')?.click();
  }));

  // More control types: categorical lab filters and local-device read-aloud controls.
  const topicByLab = { 'ai-decision-lab':'ai','ai-sorting-lab':'ai','ai-evidence-lab':'ai','qubit-lab-extra':'systems','robot-sensor-lab':'systems','energy-grid-lab':'systems','lunar-budget-lab':'space','laser-comms-lab':'space','phish-lab':'safety','neurotech-consent-lab':'safety','future-lab':'future' };
  $$('.field-lab[id]').forEach(lab => { lab.dataset.topic = topicByLab[lab.id] || 'systems'; });
  let activeLabFilter = 'all';
  const filterLabs = () => {
    const term = ($('#lab-search')?.value || '').trim().toLowerCase(); let shown = 0;
    $$('.field-lab[id]').forEach(lab => {
      const matches = (activeLabFilter === 'all' || lab.dataset.topic === activeLabFilter) && (!term || lab.innerText.toLowerCase().includes(term));
      lab.hidden = !matches; if (matches) shown++;
    });
    const count = $('#lab-filter-count'); if (count) count.textContent = `Showing ${shown} of 11 labs`;
  };
  $$('.lab-filter').forEach(button => button.addEventListener('click', () => {
    activeLabFilter = button.dataset.filter;
    $$('.lab-filter').forEach(b => { const on = b === button; b.classList.toggle('is-active',on); b.setAttribute('aria-pressed',String(on)); });
    filterLabs();
  }));
  $('#lab-search')?.addEventListener('input', filterLabs);

  const voiceSelect = $('#read-voice'), rateInput = $('#read-rate'), speech = window.speechSynthesis;
  const refreshVoices = () => {
    if (!voiceSelect || !speech) return;
    const previous = voiceSelect.value;
    const voices = speech.getVoices(); voiceSelect.replaceChildren(new Option('Default device voice',''));
    voices.forEach((voice,index) => voiceSelect.add(new Option(`${voice.name} · ${voice.lang}`,String(index))));
    if ([...voiceSelect.options].some(o => o.value === previous)) voiceSelect.value = previous;
  };
  speech?.addEventListener?.('voiceschanged', refreshVoices); if (speech) refreshVoices();
  rateInput?.addEventListener('input', () => { $('#read-rate-value').textContent = `${Number(rateInput.value).toFixed(1)}×`; });
  const speechStatus = $('#read-status');
  $('#read-start')?.addEventListener('click', () => {
    if (!speech || typeof SpeechSynthesisUtterance === 'undefined') { if (speechStatus) speechStatus.textContent = 'Read-aloud is not available in this browser. Use the on-screen text instead.'; return; }
    const visible = $$('main > section').find(section => { const r = section.getBoundingClientRect(); return r.top < innerHeight * .55 && r.bottom > 110; }) || $('#home');
    const clone = visible.cloneNode(true); clone.querySelectorAll('button,input,select,textarea,nav,canvas,script,style').forEach(n => n.remove());
    const text = (clone.innerText || '').replace(/\s+/g,' ').trim().slice(0,4500);
    if (!text) { speechStatus.textContent = 'No readable text found in this section.'; return; }
    speech.cancel(); const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = Number(rateInput?.value || 1); const voiceIndex = voiceSelect?.value;
    if (voiceIndex !== '' && voiceIndex !== undefined) utterance.voice = speech.getVoices()[Number(voiceIndex)] || null;
    utterance.onstart = () => { speechStatus.textContent = text.length >= 4500 ? 'Reading this section (first part only). Audio stays on this device.' : 'Reading this section. Audio stays on this device.'; };
    utterance.onend = () => { speechStatus.textContent = 'Finished reading this section.'; };
    utterance.onerror = () => { speechStatus.textContent = 'Speech could not start. Check your browser speech settings.'; };
    speech.speak(utterance);
  });
  $('#read-pause')?.addEventListener('click', e => {
    if (!speech) return;
    if (speech.paused) { speech.resume(); e.currentTarget.textContent = 'Pause'; if (speechStatus) speechStatus.textContent = 'Reading resumed.'; }
    else if (speech.speaking) { speech.pause(); e.currentTarget.textContent = 'Resume'; if (speechStatus) speechStatus.textContent = 'Reading paused.'; }
  });
  $('#read-stop')?.addEventListener('click', () => { speech?.cancel(); $('#read-pause').textContent = 'Pause'; if (speechStatus) speechStatus.textContent = 'Read-aloud stopped.'; });
  $$('input[name="content-density"]').forEach(input => input.addEventListener('change', () => document.documentElement.classList.toggle('ft-compact', input.value === 'compact' && input.checked)));

  // Shared lab controls: reset, presets, snapshots, compare, hints, and keyboard guidance.
  const presetSets = {
    'robot-sensor-lab': { 'Sensitive': {'sensor-threshold': 25}, 'Balanced': {'sensor-threshold': 50}, 'Fewer false alarms': {'sensor-threshold': 75} },
    'lunar-budget-lab': { 'Water priority': {'budget-water': 45,'budget-power': 30,'budget-oxygen': 20}, 'Balanced': {'budget-water': 25,'budget-power': 35,'budget-oxygen': 20}, 'Power reserve': {'budget-water': 25,'budget-power': 50,'budget-oxygen': 20} },
    'energy-grid-lab': { 'Short supply': {'grid-supply': 30,'grid-storage': 20,'grid-demand': 70}, 'Balanced': {'grid-supply': 60,'grid-storage': 35,'grid-demand': 65}, 'Surplus': {'grid-supply': 90,'grid-storage': 50,'grid-demand': 55} },
    'laser-comms-lab': { 'Clear link': {'weather-level': 10,'pointing-level': 90}, 'Cloudy': {'weather-level': 75,'pointing-level': 80}, 'Poor alignment': {'weather-level': 20,'pointing-level': 25} }
  };
  const labHints = {
    'ai-decision-lab': 'Ask who is accountable, what evidence is shown, and how a person can override a bad recommendation.',
    'ai-sorting-lab': 'More examples help only if they cover different cases. Ask whose examples are missing.',
    'qubit-lab-extra': 'With more trials, a random sample often approaches its underlying probability, but it will not be identical each time.',
    'robot-sensor-lab': 'A low threshold catches faint signals but can create false alarms; a high one can miss obstacles.',
    'lunar-budget-lab': 'Consider essential reserves first. The points are fictional and do not represent real lunar engineering units.',
    'phish-lab': 'Urgency, unfamiliar senders, and mismatched links are cues to pause and verify independently.',
    'future-lab': 'A scenario is not a prediction. Look for evidence, assumptions, and decisions that could change the outcome.',
    'ai-evidence-lab': 'Certainty in wording is not evidence. Check multiple trusted sources and identify omitted conditions.',
    'energy-grid-lab': 'Storage can shift energy across time in this toy model, but it has losses and limited capacity in reality.',
    'laser-comms-lab': 'Optical links need accurate pointing and can be affected by atmospheric conditions; real systems are more complex.',
    'neurotech-consent-lab': 'Look for specific opt-in, data minimization, clear retention limits, deletion, and a real off switch.'
  };
  const labSnapshots = new WeakMap();
  $$('.field-lab').forEach(lab => {
    const suite = document.createElement('div'); suite.className = 'field-control-suite';
    const actions = document.createElement('div'); actions.className = 'field-control-actions';
    const reset = document.createElement('button'); reset.type = 'button'; reset.textContent = 'Reset lab';
    const save = document.createElement('button'); save.type = 'button'; save.textContent = 'Save baseline';
    const compare = document.createElement('button'); compare.type = 'button'; compare.textContent = 'Compare';
    const result = document.createElement('p'); result.className = 'compare-result'; result.setAttribute('aria-live','polite');
    const snapshot = () => ({ values: [...lab.querySelectorAll('input[type="range"], select')].map(el => ({ id: el.id, value: el.value, label: lab.querySelector(`label[for="${el.id}"]`)?.textContent.replace(/\s+/g,' ').trim() || el.id })), outputs: [...lab.querySelectorAll('.field-feedback')].map(el => el.textContent.trim()).filter(Boolean) });
    reset.addEventListener('click', () => {
      lab.querySelectorAll('input[type="range"], select').forEach(el => {
        if (el.tagName === 'SELECT') { const idx = [...el.options].findIndex(o => o.defaultSelected); el.selectedIndex = idx >= 0 ? idx : 0; }
        else el.value = el.defaultValue;
        el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
      });
      lab.querySelectorAll('.decision-choice, .future-choice, .phish-choice, .evidence-choice, .neuro-choice').forEach(el => el.setAttribute('aria-pressed','false'));
      lab.querySelectorAll('.decision-feedback').forEach(el => { el.hidden = true; el.textContent = ''; });
      const futureOutput = $('#future-scenario-output',lab); if (futureOutput) futureOutput.textContent = 'Choose a scenario to reveal its trade-off.';
      const quizOutput = $('#phish-feedback',lab); if (quizOutput) quizOutput.textContent = 'Look for pressure, unusual senders, and mismatched links.';
      const evidenceOutput = $('#evidence-feedback',lab); if (evidenceOutput) evidenceOutput.textContent = 'Look for evidence, missing conditions, and independent sources.';
      const neuroOutput = $('#neuro-feedback',lab); if (neuroOutput) neuroOutput.textContent = 'A good consent flow explains what is collected, why, where it goes, how long it stays, and how to opt out.';
      labSnapshots.delete(lab); result.textContent = 'Controls reset to their starting values. Your explored progress is kept.';
    });
    save.addEventListener('click', () => { labSnapshots.set(lab, snapshot()); result.textContent = 'Baseline saved for this visit. Change a control, then compare.'; });
    compare.addEventListener('click', () => {
      const before = labSnapshots.get(lab);
      if (!before) { result.textContent = 'Save a baseline first, then change a control and compare.'; return; }
      const now = snapshot(); const differences = now.values.filter(item => item.value !== before.values.find(x => x.id === item.id)?.value);
      const inputSummary = differences.length ? differences.map(item => `${item.label}: ${before.values.find(x => x.id === item.id)?.value} → ${item.value}`).join(' · ') : 'No inputs changed yet.';
      const oldOutcome = before.outputs.join(' / ') || 'No feedback captured';
      const newOutcome = now.outputs.join(' / ') || 'No feedback captured';
      result.textContent = `${inputSummary} Baseline outcome: ${oldOutcome} Current outcome: ${newOutcome}`;
    });
    actions.append(reset, save, compare);
    const presets = presetSets[lab.id];
    if (presets) {
      const select = document.createElement('select'); select.className = 'lab-preset'; select.setAttribute('aria-label','Choose a preset');
      select.add(new Option('Choose preset…',''));
      Object.keys(presets).forEach(name => select.add(new Option(name,name)));
      select.addEventListener('change', () => { const set = presets[select.value]; if (!set) return; Object.entries(set).forEach(([id,value]) => { const input = document.getElementById(id); if (input) { input.value = value; input.dispatchEvent(new Event('input',{bubbles:true})); } }); result.textContent = `Preset applied: ${select.value}. You can still adjust each value.`; });
      actions.prepend(select);
    }
    const help = document.createElement('details'); help.className = 'lab-control-help';
    const hint = labHints[lab.id] || 'Predict what will happen, change one input at a time, then check the feedback.';
    help.innerHTML = `<summary>Hint &amp; step-by-step</summary><p><b>Hint:</b> ${hint}</p><ol><li>Predict an outcome.</li><li>Change one control.</li><li>Use Compare to check against a saved baseline.</li><li>Reset and try another setting.</li></ol><p>Keyboard: Tab to a control; use arrow keys for sliders and Enter or Space for buttons.</p>`;
    suite.append(actions, result, help);
    const mission = $('.mission-check',lab); if (mission) mission.before(suite); else lab.append(suite);
  });

  // Keep content easy to navigate and provide a standard guide on hands-on sections.
  const labs = $$('#ai-trainer, #agentic-ai, #jarvis, #robot-studio, #code-bot, #drone-swarm, #rover-game, #mini-arcade, #qubit-lab, #cipher-lab, #holo-draw, #laser-comms, #power-beaming, #energy-grid, #cyber-lab, #spot-ai');
  labs.forEach(section => {
    if (section.querySelector('.activity-guide')) return;
    const title = $('h2', section)?.textContent?.trim() || 'Interactive lab';
    const guide = document.createElement('details'); guide.className = 'activity-guide';
    guide.innerHTML = `<summary>How to use this lab</summary><p><strong>Goal:</strong> Explore “${title.replace(/[<>]/g, '')}” and notice how changing an input affects the result.</p><p><strong>Try:</strong> Make a prediction, change one control at a time, then compare. Use the on-screen reset if you want to start over.</p><p><strong>Reflect:</strong> What did the activity leave out? Which assumptions affect the result?</p><p><strong>Access &amp; accuracy:</strong> This is an educational experience. Some outputs are illustrative simulations, not live measurements. Where available, use keyboard/touch alternatives. Camera, microphone, eye, or motion controls should only be enabled after reviewing the browser permission prompt.</p></details>`;
    const heading = section.querySelector('.section-heading, .section-copy, .reel-head, .trajectory-head');
    if (heading) heading.insertAdjacentElement('afterend', guide); else section.prepend(guide);
  });

  // Lightweight reading estimates, chapter source shortcuts, and per-activity share links.
  $$('#home, #field-missions, #ai, #neural-tech, #timeline, #impact, #passport, #idea-lab').forEach(section => {
    const heading = $('h1, h2', section); if (!heading) return;
    const words = (section.innerText || '').trim().split(/\s+/).filter(Boolean).length;
    const meta = document.createElement('span'); meta.className = 'read-time'; meta.textContent = `About ${Math.max(1, Math.ceil(words / 220))} min to read`;
    heading.insertAdjacentElement('afterend', meta);
    const sources = $$('a[href^="http"]', section).slice(0, 3);
    if (sources.length) {
      const details = document.createElement('details'); details.className = 'chapter-sources';
      const summary = document.createElement('summary'); summary.textContent = 'Sources & further reading'; details.append(summary);
      const list = document.createElement('ul');
      sources.forEach(a => { const li = document.createElement('li'); const copy = document.createElement('a'); copy.href = a.href; copy.textContent = a.textContent.trim() || a.href; copy.target = '_blank'; copy.rel = 'noreferrer'; li.append(copy); list.append(li); });
      details.append(list); heading.insertAdjacentElement('afterend', details);
    }
  });
  $$('.field-lab[id]').forEach(lab => {
    const share = document.createElement('button'); share.type = 'button'; share.className = 'lab-share'; share.textContent = 'Copy link to this lab';
    share.addEventListener('click', async () => { try { await navigator.clipboard.writeText(`${location.href.split('#')[0]}#${lab.id}`); share.textContent = 'Lab link copied ✓'; } catch { share.textContent = `Use #${lab.id} from the address bar`; } setTimeout(() => share.textContent = 'Copy link to this lab', 2200); });
    lab.append(share);
  });

  // The small hub quiz gives teaching feedback and can be replayed without replacing the full quiz.
  const hubQuizItems = [
    { q: 'Which device uses qubits?', answers: ['A classical calculator', 'A quantum computer', 'A solar panel'], correct: 1, why: 'Qubits are the information units used in quantum computing.' },
    { q: 'What should you do with an important AI answer?', answers: ['Trust it automatically', 'Check it against reliable sources', 'Share your password'], correct: 1, why: 'AI can make mistakes. Verify important claims with reliable sources.' },
    { q: 'What does a robot sensor do?', answers: ['Detects signals from its surroundings', 'Guarantees perfect decisions', 'Replaces all software'], correct: 0, why: 'Sensors provide data such as distance, light, or temperature for a system to process.' }
  ];
  let hubQuizIndex = 0;
  const renderHubQuiz = () => {
    const item = hubQuizItems[hubQuizIndex];
    const title = $('#hub-quiz-question'), options = $('#hub-quiz-options'), feedback = $('#hub-quiz-feedback');
    if (!title || !options || !feedback) return;
    title.textContent = item.q; feedback.textContent = 'Choose an answer to see why.';
    options.replaceChildren(...item.answers.map((answer, index) => {
      const button = document.createElement('button'); button.type = 'button'; button.textContent = answer;
      button.addEventListener('click', () => { feedback.textContent = `${index === item.correct ? 'Correct. ' : 'Not quite. '}${item.why}`; });
      return button;
    }));
  };
  renderHubQuiz();
  $('#hub-quiz-next')?.addEventListener('click', () => { hubQuizIndex = (hubQuizIndex + 1) % hubQuizItems.length; renderHubQuiz(); });

  // Classroom / presenter controls.
  const presenter = $('#presenter-mode');
  let presenterStarted = 0, presenterTimer = null;
  const updatePresenterTimer = () => {
    const elapsed = Math.floor((Date.now() - presenterStarted) / 1000);
    const clock = $('#presenter-timer'); if (clock) clock.textContent = `${String(Math.floor(elapsed/60)).padStart(2,'0')}:${String(elapsed%60).padStart(2,'0')}`;
  };
  presenter?.addEventListener('click', () => {
    const enabled = document.body.classList.toggle('presenter-mode');
    presenter.setAttribute('aria-pressed', String(enabled)); presenter.textContent = enabled ? 'Exit classroom view' : 'Classroom view';
    $('#presenter-bar').hidden = !enabled;
    if (enabled) { presenterStarted = Date.now(); updatePresenterTimer(); presenterTimer = setInterval(updatePresenterTimer, 1000); movePresenter(0); }
    else { clearInterval(presenterTimer); presenterTimer = null; $$('.presenter-current').forEach(e => e.classList.remove('presenter-current')); }
  });
  const majorChapters = ['home','ai','qubit-lab','mini-arcade','cyber-lab','timeline','passport'];
  const movePresenter = (direction) => {
    let idx = majorChapters.findIndex(id => { const e = document.getElementById(id); const r = e?.getBoundingClientRect(); return r && r.top < innerHeight*.35 && r.bottom > innerHeight*.35; });
    idx = Math.max(0, Math.min(majorChapters.length-1, (idx < 0 ? 0 : idx) + direction));
    $$('.presenter-current').forEach(e => e.classList.remove('presenter-current'));
    const current = document.getElementById(majorChapters[idx]);
    current?.classList.add('presenter-current'); current?.scrollIntoView({ behavior: 'smooth' });
    $('#presenter-current').textContent = `${idx+1} / ${majorChapters.length}`;
  };
  $('#presenter-prev')?.addEventListener('click', () => movePresenter(-1));
  $('#presenter-next')?.addEventListener('click', () => movePresenter(1));
  $('#presenter-print')?.addEventListener('click', () => window.print());
  $('#share-activity')?.addEventListener('click', async () => {
    const btn = $('#share-activity');
    try { await navigator.clipboard.writeText(location.href.split('#')[0] + '#field-missions'); btn.textContent = 'Link copied ✓'; }
    catch { btn.textContent = 'Copy blocked — share from address bar'; }
    setTimeout(() => btn.textContent = 'Copy activity link', 2200);
  });
  $('#poll-privacy-note')?.addEventListener('click', (event) => {
    const button = event.currentTarget;
    let note = $('#poll-privacy-feedback');
    if (!note) { note = document.createElement('p'); note.id = 'poll-privacy-feedback'; note.setAttribute('role','status'); note.textContent = 'Before voting: state whether results are anonymous, who can see them, and how long they are kept. Invite no names or sensitive personal details.'; button.closest('.poll-privacy')?.append(note); }
    else note.remove();
  });

  // Low-motion toggle is independent from the system-level reduced-motion setting.
  const motionBtn = $('#motion-toggle-refresh');
  motionBtn?.addEventListener('click', () => {
    const enabled = document.documentElement.classList.toggle('ft-reduce-motion');
    motionBtn.setAttribute('aria-pressed', String(enabled)); motionBtn.textContent = enabled ? 'Motion reduced ✓' : 'Reduce motion';
  });
  $('#text-size-toggle')?.addEventListener('click', e => {
    const large = document.documentElement.classList.toggle('ft-large-text');
    e.currentTarget.setAttribute('aria-pressed', String(large)); e.currentTarget.textContent = large ? 'Text: large ✓' : 'Larger text';
  });
  $('#contrast-toggle')?.addEventListener('click', e => {
    const on = document.documentElement.classList.toggle('ft-high-contrast');
    e.currentTarget.setAttribute('aria-pressed', String(on)); e.currentTarget.textContent = on ? 'High contrast ✓' : 'High contrast';
  });
  $('#effects-toggle')?.addEventListener('click', e => {
    const on = document.documentElement.classList.toggle('ft-simple-effects');
    e.currentTarget.setAttribute('aria-pressed', String(on)); e.currentTarget.textContent = on ? 'Effects simplified ✓' : 'Simplify visual effects';
  });

  // Site-level opt-in gate for features that request camera or microphone access.
  const sensorPrefs = { camera: false, mic: false, gaze: false };
  const sensorStatus = $('#sensor-gate-status');
  const updateSensorStatus = () => {
    const allowed = Object.entries(sensorPrefs).filter(([,v])=>v).map(([k])=>k);
    if (sensorStatus) sensorStatus.textContent = allowed.length ? `Site opt-in enabled for: ${allowed.join(', ')}. Your browser may still ask separately.` : 'Camera, microphone, and gaze demos are gated until you opt in here.';
  };
  [['#allow-camera','camera'],['#allow-mic','mic'],['#allow-gaze','gaze']].forEach(([selector,key]) => $(selector)?.addEventListener('change', e => { sensorPrefs[key] = e.target.checked; updateSensorStatus(); }));
  const sensorButtons = { '#voice-listen-btn':'mic', '#face-cam-btn':'camera', '#hand-control-start':'camera', '#eye-start-btn':'gaze', '#er-launch-eye':'gaze', '#gesture-command':'camera' };
  document.addEventListener('click', e => {
    const target = e.target.closest(Object.keys(sensorButtons).join(',')); if (!target) return;
    const permission = sensorButtons[`#${target.id}`];
    const permitted = permission === 'gaze' ? (sensorPrefs.gaze && sensorPrefs.camera) : sensorPrefs[permission];
    if (permitted) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (sensorStatus) sensorStatus.textContent = permission === 'gaze' ? 'Enable both eye / gaze controls and camera-based demos first. The browser will still ask for camera permission.' : `Enable ${permission === 'mic' ? 'microphone' : 'camera'} demos first. Your browser will still ask for permission.`;
    const settings = $('.permission-settings'); if (settings) settings.open = true;
    const outer = $('.access-tools'); if (outer) outer.open = true;
  }, true);

  document.addEventListener('keydown', e => {
    if (e.altKey && /^[1-7]$/.test(e.key)) {
      const el = document.getElementById(majorChapters[Number(e.key)-1]);
      if (el) { e.preventDefault(); el.scrollIntoView({ behavior: 'smooth' }); }
    }
  });
})();
