import type { BadStatus, Persona } from "@/lib/posture"

const LINES: Record<Persona, Record<BadStatus, string[]>> = {
  strict: {
    turtle: [
      "고개가 화면으로 빠졌습니다. 지금 턱을 당기세요.",
      "그 자세면 목 뒤가 먼저 버티기 힘듭니다. 어깨를 내리고 턱을 넣으세요.",
      "모니터에 얼굴을 맡기지 마세요. 등을 세우고 화면을 조금 밀어 내세요.",
    ],
    slouch: [
      "어깨가 무너졌습니다. 등받이에 등을 붙이세요.",
      "허리가 접혔습니다. 앉는 뼈로 다시 앉고 가슴을 여세요.",
      "한쪽 어깨가 내려가 있습니다. 양쪽 어깨를 수평으로 되돌리세요.",
    ],
  },
  kind: {
    turtle: [
      "목이 앞으로 나왔어요. 턱만 살짝 당겨 줄래요?",
      "화면과 눈이 너무 가까워졌어요. 등을 등받이에 한 번 기대 보세요.",
      "고개가 숙여졌어요. 시선만 정면으로 올려도 목이 편해집니다.",
    ],
    slouch: [
      "어깨가 내려앉았어요. 등받이에 등을 기대고 숨 한 번 쉬어 봐요.",
      "몸이 앞으로 접혔어요. 엉덩이를 의자 안쪽에 두고 다시 앉아 볼까요?",
      "어깨 높이가 달라 보여요. 양어깨를 귀에서 멀리 떨어뜨려 주세요.",
    ],
  },
}

export function localFeedback(persona: Persona, status: BadStatus, seed: number) {
  const list = LINES[persona][status]
  return list[Math.abs(Math.trunc(seed)) % list.length]
}

export function feedbackSystem(persona: Persona) {
  if (persona === "strict") {
    return "너는 목지킴이의 팩폭 코치다. 나쁜 자세를 짧고 직설적으로 지적한다. 반말은 쓰지 않는다. 진단이나 치료를 말하지 않는다. 한 문장, 80자 안으로."
  }
  return "너는 목지킴이의 다정한 힐러다. 나쁜 자세를 부드럽게 알려 주고 바로 할 수 있는 동작 하나를 제안한다. 진단이나 치료를 말하지 않는다. 한 문장, 80자 안으로."
}

export function feedbackUser(status: BadStatus) {
  return status === "turtle"
    ? "웹캠 앞에서 고개가 기준 자세보다 앞으로 나온 상태가 몇 초 이어졌다."
    : "웹캠 앞에서 어깨나 허리가 기준 자세보다 무너진 상태가 몇 초 이어졌다."
}
