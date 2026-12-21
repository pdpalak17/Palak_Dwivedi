(() => {
  const hero = document.getElementById("home");
  const pd = document.getElementById("pdCharacter");
  const dd = document.getElementById("turtle");
  const bubble = document.getElementById("characterDialogue");
  const speaker = document.getElementById("dialogueSpeaker");
  const text = document.getElementById("dialogueText");
  const count = document.getElementById("dialogueCount");
  const next = document.getElementById("nextDialogue");
  const close = document.getElementById("closeDialogue");
  const intros = {
    PD: [
      ["PD", "Hey! I'm Palak Dwivedi, but you can call me PD. I'm an AI and ML engineer, researcher, and someone who enjoys turning curious ideas into intelligent systems. When I'm not experimenting with models, I'm probably debugging something that worked perfectly five minutes ago. Oh, and that little guy beside me? That's DD, my self-appointed development assistant."]
    ],
    DD: [
      ["DD", "Hello, human! I'm DD, her pet and unofficial development partner. My name is .dev dwivedi, like a file name. Yeah, I know, she didn't put much effort into naming me. Sometimes she even calls me Doordarshan. Don't ask. Anyway, I help PD with development, supervise her debugging sessions, and provide emotional support when her code refuses to cooperate. Basically, I'm the brains behind the operation."],
      ["PD", "The brains behind the operation? You literally sleep through every debugging session."],
      ["DD", "It's called background processing, PD."]
    ]
  };
  const conversations = [
    [["DD", "PD, have you tried turning it off and on again?"], ["PD", "DD, that's not how you debug a machine learning model."], ["DD", "Not with that attitude."]],
    [["DD", "Have you checked out our projects yet?"], ["PD", "Our projects?"], ["DD", "Yes. You write the code. I provide the moral support. It's a collaborative effort."]],
    [["PD", "I work with artificial intelligence."], ["DD", "And I work with natural intelligence."], ["PD", "You spent twenty minutes trying to climb over a charging cable."], ["DD", "It was a complex optimization problem."]],
    [["PD", "DD, we need to finish this project faster."], ["DD", "I'm a turtle, PD. Manage your expectations."]],
    [["DD", "She could have named me something cool, like Turbo or Leonardo."], ["PD", ".dev dwivedi is a perfectly good file name."], ["DD", "You called me Doordarshan yesterday."], ["PD", "It suits you."]],
    [["DD", "I've been training my own machine learning model."], ["PD", "What does it predict?"], ["DD", "When you're going to feed me."], ["PD", "What's the accuracy?"], ["DD", "Not great. Your schedule is terrible."]],
    [["DD", "Don't forget to download PD's resume. I'd give you mine too, but apparently sleeping isn't a professional skill."], ["PD", "Neither is eating."], ["DD", "This workplace is incredibly toxic."]],
    [["DD", "Scroll down! We've built some pretty cool stuff."], ["PD", "You mean I've built some pretty cool stuff."], ["DD", "There is no I in teamwork, PD."]]
  ];
  const seen = {PD: false, DD: false};
  const audio = new Audio();
  audio.preload = "none";
  audio.playbackRate = 1.25;
  let muted = false;
  try { muted = localStorage.getItem("portfolio-voices-muted") === "true"; } catch {}
  const muteButton = document.getElementById("voiceToggle");
  function syncMute() {
    muteButton.textContent = muted ? "Intro voice off" : "Intro voice on";
    muteButton.setAttribute("aria-pressed", String(muted));
  }
  syncMute();
  let generation = 0;
  function stopAudio() {
    generation++;
    audio.onended = null;
    audio.onerror = null;
    audio.pause();
    if ("speechSynthesis" in window) speechSynthesis.cancel();
  }
  muteButton.addEventListener("click", () => {
    muted = !muted;
    try { localStorage.setItem("portfolio-voices-muted", String(muted)); } catch {}
    syncMute();
    if (active) showLine();
  });
  let sequence = [], index = 0, cursor = 0, timer, hideTimer, active = false, introduction = false;
  let lastTrigger = null;

  function clearTimers() {
    clearTimeout(timer);
    clearTimeout(hideTimer);
  }
  function resetCharacters() {
    pd.classList.remove("character-speaking", "character-listening");
    dd.classList.remove("character-speaking", "character-listening");
  }
  function finish(restoreFocus = false) {
    clearTimers();
    stopAudio();
    active = false;
    resetCharacters();
    bubble.classList.remove("dialogue-visible");
    bubble.classList.add("dialogue-leaving");
    hideTimer = setTimeout(() => {
      if (!active) {
        bubble.hidden = true;
        bubble.classList.remove("dialogue-leaving");
        text.textContent = "";
      }
    }, 180);
    if (restoreFocus && lastTrigger) lastTrigger.focus();
  }
  function showLine() {
    clearTimers();
    stopAudio();
    if (index >= sequence.length) {
      finish();
      return;
    }
    active = true;
    const [who, line] = sequence[index];
    resetCharacters();
    (who === "PD" ? pd : dd).classList.add("character-speaking");
    (who === "PD" ? dd : pd).classList.add("character-listening");
    bubble.dataset.speaker = who;
    bubble.hidden = false;
    bubble.classList.remove("dialogue-leaving", "dialogue-visible");
    speaker.textContent = who === "PD" ? "PD · Palak Dwivedi" : "DD · .dev dwivedi";
    text.textContent = line;
    count.textContent = String(index + 1).padStart(2, "0") + " / " + String(sequence.length).padStart(2, "0");
    next.textContent = index === sequence.length - 1 ? "Done ✓" : "Next →";
    // Restart the entrance without creating another live region.
    void bubble.offsetWidth;
    bubble.classList.add("dialogue-visible");
    const words = line.trim().split(/\s+/).length;
    const readingTime = Math.max(4500, words * 420 + 1800);
    const silentAdvance = () => { timer = setTimeout(advance, readingTime); };
    if (muted || !introduction) silentAdvance();
    if (!muted && introduction && index === 0) {
      const clip = (window.portfolioVoices || []).find(item => item.speaker === who && item.text === line);
      const token = generation;
      const fallback = () => {
        if (token !== generation) return;
        if (!("speechSynthesis" in window)) { silentAdvance(); return; }
        const utterance = new SpeechSynthesisUtterance(line.replace(/\.dev dwivedi/gi, "dot dev dwivedi").replace(/\bDD\b/g, "Dee Dee").replace(/\bPD\b/g, "P D"));
        const voices = speechSynthesis.getVoices();
        const preferred = voices.filter(v => /en[-_]IN/i.test(v.lang));
        const candidates = preferred.length ? preferred : voices.filter(v => /^en/i.test(v.lang));
        if (candidates.length) utterance.voice = candidates[who === "PD" ? 0 : Math.min(1, candidates.length - 1)];
        utterance.pitch = who === "PD" ? 1.08 : 0.86;
        utterance.rate = 1.25;
        utterance.lang = "en-IN";
        utterance.onend = () => { if (token === generation) { clearTimeout(timer); timer = setTimeout(advance, 650); } };
        utterance.onerror = () => { if (token === generation) silentAdvance(); };
        speechSynthesis.speak(utterance);
      };
      if (clip) {
        audio.src = clip.src;
        audio.onended = () => { if (token === generation) { clearTimeout(timer); timer = setTimeout(advance, 650); } };
        let failed = false;
        const recover = () => { if (!failed) { failed = true; fallback(); } };
        audio.onerror = recover;
        audio.play().catch(recover);
      } else fallback();
    }
  }
  function advance() {
    if (!active) return;
    index++;
    showLine();
  }
  function start(who, trigger) {
    clearTimers();
    lastTrigger = trigger;
    if (!seen[who]) {
      sequence = intros[who];
      seen[who] = true;
      introduction = true;
    } else {
      sequence = conversations[cursor];
      cursor = (cursor + 1) % conversations.length;
      introduction = false;
    }
    index = 0;
    showLine();
  }
  pd.addEventListener("click", () => start("PD", pd));
  dd.addEventListener("click", () => start("DD", dd));
  next.addEventListener("click", advance);
  close.addEventListener("click", () => finish(true));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && active) finish(true);
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && active) finish();
  });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting && active) finish();
    }, {threshold: 0}).observe(hero);
  }
})();
