"use client";

import { useEffect, useRef, useState } from "react";

const TOTAL_SECONDS = 20 * 60;
const RING = 377;

const STRETCHES = [
  {
    icon: "🦒",
    title: "1단계: 턱 뒤로 당기기 (Chin Tuck)",
    body: "손가락으로 턱을 밀어 귀와 어깨 라인을 맞춘 뒤 5초간 유지하세요.",
    holdSeconds: 5,
  },
  {
    icon: "🦅",
    title: "2단계: 견갑골 날개뼈 모으기",
    body: "가슴을 활짝 열고 양 날개뼈를 등 뒤로 꽉 조여 7초간 유지합니다.",
    holdSeconds: 7,
  },
];

function formatClock(totalSeconds: number) {
  const mins = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
  const secs = (totalSeconds % 60).toString().padStart(2, "0");
  return `${mins}:${secs}`;
}

export function EyeRestPanel({ onSessionComplete }: { onSessionComplete?: () => void }) {
  const [seconds, setSeconds] = useState(TOTAL_SECONDS);
  const [running, setRunning] = useState(false);
  const [finishedMessage, setFinishedMessage] = useState<string | null>(null);
  const [holdingIndex, setHoldingIndex] = useState<number | null>(null);
  const [holdLeft, setHoldLeft] = useState(0);
  const secondsRef = useRef(TOTAL_SECONDS);
  const onCompleteRef = useRef(onSessionComplete);

  useEffect(() => {
    onCompleteRef.current = onSessionComplete;
  }, [onSessionComplete]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      if (secondsRef.current > 1) {
        secondsRef.current -= 1;
        setSeconds(secondsRef.current);
        return;
      }
      secondsRef.current = 0;
      setSeconds(0);
      window.clearInterval(id);
      setRunning(false);
      setFinishedMessage("20분이 지났습니다! 창밖 먼 곳을 20초간 바라보며 눈과 목을 쉬어주세요.");
      onCompleteRef.current?.();
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (holdingIndex === null || holdLeft <= 0) return;
    const id = window.setTimeout(() => setHoldLeft((left) => left - 1), 1000);
    return () => window.clearTimeout(id);
  }, [holdingIndex, holdLeft]);

  function startHold(index: number) {
    setHoldingIndex(index);
    setHoldLeft(STRETCHES[index].holdSeconds);
  }

  function toggle() {
    setFinishedMessage(null);
    setRunning((prev) => !prev);
  }

  function reset() {
    secondsRef.current = TOTAL_SECONDS;
    setSeconds(TOTAL_SECONDS);
    setRunning(false);
    setFinishedMessage(null);
  }

  const offset = RING * (1 - seconds / TOTAL_SECONDS);

  return (
    <div className="space-y-4">
      <section className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm space-y-4" aria-label="20-20-20 눈 휴식 타이머">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[#253e30] flex items-center gap-1.5 min-w-[12rem]">
            <span aria-hidden="true">👁️</span> 20-20-20 눈 & 목 휴식 타이머
          </h2>
          <span className="shrink-0 text-[11px] text-[#285b46] bg-[#f3f6ed] px-2 py-0.5 rounded border border-[#dde5d4] font-medium whitespace-nowrap">
            20분 집중 모드
          </span>
        </div>

        <div className="relative w-[140px] h-[140px] mx-auto">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 140 140" aria-hidden="true">
            <circle cx="70" cy="70" r="60" fill="none" stroke="#e7eee2" strokeWidth="8" />
            <circle
              cx="70"
              cy="70"
              r="60"
              fill="none"
              stroke="#285b46"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={RING}
              strokeDashoffset={offset}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-extrabold font-mono text-[#253e30]">{formatClock(seconds)}</span>
            <span className="text-[10px] text-[#7a847a]">휴식까지 남은 시간</span>
          </div>
        </div>

        {finishedMessage && (
          <p className="rounded-xl bg-emerald-50 text-emerald-900 text-xs leading-relaxed px-3 py-2">🔔 {finishedMessage}</p>
        )}

        <div className="flex gap-2 justify-center">
          <button type="button" onClick={toggle} className="whitespace-nowrap text-xs font-semibold py-1.5 px-4 rounded-lg bg-[#285b46] text-white">
            {running ? "⏸ 일시정지" : seconds === TOTAL_SECONDS ? "▶ 타이머 시작" : "▶ 타이머 재개"}
          </button>
          <button type="button" onClick={reset} className="whitespace-nowrap text-xs font-semibold py-1.5 px-3 rounded-lg border border-[#dce3d2] bg-white text-[#5f7a4f]">
            ↺ 리셋
          </button>
        </div>
      </section>

      <section className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm space-y-3" aria-label="거북목 완화 스트레칭">
        <h2 className="text-sm font-bold text-[#253e30] flex items-center gap-1.5">
          <span aria-hidden="true">🧘</span> 즉각 거북목 완화 스트레칭
        </h2>
        <div className="space-y-2">
          {STRETCHES.map((step, index) => {
            const active = holdingIndex === index;
            const done = active && holdLeft <= 0;
            return (
              <div key={step.title} className="flex gap-3 items-center rounded-xl border border-[#e2e6db] bg-[#f8f9f5] px-3 py-3">
                <div className="shrink-0 text-2xl bg-[#e7eee2] rounded-[10px] px-2 py-1" aria-hidden="true">{step.icon}</div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-[13px] font-bold text-[#253e30]">{step.title}</h3>
                  <p className="text-xs text-[#748077] leading-relaxed">{step.body}</p>
                </div>
                <button
                  type="button"
                  onClick={() => startHold(index)}
                  className="shrink-0 whitespace-nowrap text-[11px] font-semibold px-2.5 py-1.5 rounded-lg border border-[#dce3d2] bg-white text-[#285b46]"
                >
                  {done ? "완료" : active ? `${holdLeft}초` : `${step.holdSeconds}초 유지`}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
