/** The robot's greeting, spoken with the browser's built-in voice. */
const GREETING = "Welcome to Beyond The Web";

export const voice = { talking: false };

export function greet() {
  const synth = window.speechSynthesis;
  if (!synth || synth.speaking) return;

  const line = new SpeechSynthesisUtterance(GREETING);
  const english = synth.getVoices().filter((v) => v.lang.startsWith("en"));
  const preferred = english.find((v) => /female|zira|samantha|heera|neerja|aria|jenny/i.test(v.name)) ?? english[0];
  if (preferred) line.voice = preferred;
  line.lang = preferred?.lang ?? "en-IN";
  line.rate = 0.92;
  line.pitch = 1.05;
  line.onstart = () => (voice.talking = true);
  line.onend = line.onerror = () => (voice.talking = false);
  synth.speak(line);
}
