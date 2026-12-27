/* ============================================================
   THE PLACE BETWEEN — your settings.
   Edit this file, save it, and reload the game. Nothing else
   needs to change. Keep the quotes and commas as they are.
   ============================================================ */
window.GAME_CONFIG = {
  title: "THE PLACE BETWEEN",
  subtitle: "a mystery in five chapters",
  creatorCredit: "Made with care, for someone in particular",

  // Short text shown before the first scene. Use "" to skip it.
  introText: "Some houses keep what happened in them.",

  // ---- The final letter ------------------------------------
  letter: {
    title: "For you",
    paragraphs: [
      "Ete du es kardum es uremn amboxj tnov ancar u bacahaytecir bolor gaxtniqnery.",
      "Es shutvanic ei uzum qez senc mi xax nvirei, senc andzrevot, mysterious, with full of secrets in it yk, isk du senc pupsik pupsik ancneir.",
      "Du shat lav es poqr detalner nkatum, thats one of your cute things i love about u",
      "Apres vor lsum es indz amen angam vor tenc poqr baner es nkatum daje amenachnkatvogh baneri mej arevs.",
      "Thank you for choosing me,i love you, du im taghandn es kyanqs!!!"
    ],
    signature: "Always yours",
    typingSpeed: 28,          // letters per second
    paragraphSpacing: 1.0     // space between paragraphs, in lines
  },

  // ---- Chapters --------------------------------------------
  chapters: [
    { name: "The Whispering Forest",  description: "Bellhaven, October 2026. A road that ends at a house." },
    { name: "The House Without Doors", description: "Everyone remembers something. No one remembers the same thing." },
    { name: "The Lake of Hours",      description: "Morning, and one chair that will not be filled." },
    { name: "The Endless Staircase",  description: "Twenty years of rooms nobody opened." },
    { name: "The Place Between",      description: "Where she has been all along." }
  ],

  // ---- Play ------------------------------------------------
  narrationEnabled: true,     // italic narrator captions in cinematic scenes
  dialogueSpeed: 45,          // letters per second (999 = instant)
  movementSpeed: 62,          // game pixels per second
  transitionDuration: 700,    // milliseconds for fades between places

  // ---- Sound (0 to 1) --------------------------------------
  musicVolume: 0.6,
  sfxVolume: 0.7,
  ambientVolume: 0.6,

  // ---- Screen ----------------------------------------------
  screenEffects: {
    rain: true,
    fog: true,
    particles: true,
    vignette: true,
    screenShake: true
  },

  accessibility: {
    textScale: 1.0,           // 0.85 – 1.3
    highContrastText: false,
    reduceMotion: false,      // calmer camera, no shake, fewer particles
    showInteractMarkers: true,
    hintsAvailable: true      // "Hint" button in the journal
  }
};
