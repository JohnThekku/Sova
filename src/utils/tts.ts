/**
 * Text-to-speech helper using Web Speech API.
 * Tries to pick English or Arabic voice based on characters in the text.
 * Gracefully no-ops if not supported.
 */
function pickLang(text: string) {
  // crude detection
  const hasArabic = /[\u0600-\u06FF]/.test(text);
  return hasArabic ? "ar" : "en";
}

export async function speak(text?: string) {
  if (!text) return;
  if (typeof window === "undefined") return;
  const synth = window.speechSynthesis;
  if (!synth) return;

  const lang = pickLang(text);

  // wait for voices to load (if needed)
  await new Promise<void>(res => {
    let tries = 0;
    const id = setInterval(() => {
      if (synth.getVoices().length || tries > 10) {
        clearInterval(id);
        res();
      }
      tries++;
    }, 150);
  });

  const utter = new SpeechSynthesisUtterance(text);
  const voices = speechSynthesis.getVoices();
  const preferred = voices.find(v => v.lang.toLowerCase().startsWith(lang));
  if (preferred) utter.voice = preferred;
  utter.lang = preferred?.lang || (lang === "ar" ? "ar-SA" : "en-US");
  utter.rate = 1.0;
  utter.pitch = 1.0;

  synth.cancel(); // stop previous
  synth.speak(utter);
}
