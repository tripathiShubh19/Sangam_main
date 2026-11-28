import type { Language } from '../types'

/**
 * Speaks a short Hindi or English phrase using the browser's Web Speech API.
 * Designed for low-literacy users so every card and banner can be listened to.
 */
export function speakText(text: string, lang: Language = 'hi'): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return
  }

  try {
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = lang === 'hi' ? 'hi-IN' : 'en-IN'
    utterance.rate = 0.92
    utterance.pitch = 1

    const voices = window.speechSynthesis.getVoices()
    const matchedVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith(lang === 'hi' ? 'hi' : 'en-in')) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(lang))
    if (matchedVoice) {
      utterance.voice = matchedVoice
    }

    window.speechSynthesis.speak(utterance)
  } catch {
    // Ignore speech synthesis errors on restricted environments
  }
}
