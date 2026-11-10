export function chime() {
  const AudioCtx =
    window.AudioContext ||
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AudioCtx) return
  const context = new AudioCtx()
  const now = context.currentTime
  ;[523.25, 659.25].forEach((frequency, index) => {
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = "sine"
    oscillator.frequency.value = frequency
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(0.06, now + 0.02 + index * 0.14)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45 + index * 0.14)
    oscillator.connect(gain).connect(context.destination)
    oscillator.start(now + index * 0.14)
    oscillator.stop(now + 0.55 + index * 0.14)
  })
  window.setTimeout(() => void context.close(), 1200)
}

export function notifyBreak() {
  if (typeof Notification === "undefined" || Notification.permission !== "granted") {
    return
  }
  try {
    new Notification("목지킴이", {
      body: "목을 풀어줄 시간입니다. 3분 루틴으로 오세요.",
    })
  } catch {
    // Notifications can fail in private windows. The on-screen banner still shows.
  }
}

export function requestNotifyPermission() {
  if (typeof Notification === "undefined" || Notification.permission !== "default") {
    return
  }
  void Notification.requestPermission()
}
