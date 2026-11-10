import { DeskCheck } from "@/components/desk-check"

const RULES = [
  {
    title: "화면 윗선은 눈높이거나 살짝 아래",
    detail:
      "노트북만 책상에 두면 고개가 숙여집니다. 책이나 받침대 위에 올리고, 눈은 화면 상단을 내려다보게 맞추세요.",
  },
  {
    title: "귀는 어깨 위에",
    detail:
      "옆에서 봤을 때 귀가 어깨보다 앞에 있으면 목 뒤 근육이 머리를 붙잡고 있는 중입니다. 턱을 살짝 뒤로 당기세요.",
  },
  {
    title: "50분 작업, 3분 목",
    detail:
      "기본 간격은 50분입니다. 알림이 오면 3분 루틴을 끝내고 타이머를 다시 시작하세요. 25·40·60분으로 바꿀 수 있습니다.",
  },
  {
    title: "20분마다 먼 곳 20초",
    detail:
      "가까운 화면에만 초점을 두면 눈도 목도 같이 경직됩니다. 창밖이나 복도 끝을 20초 바라보세요.",
  },
]

export function GuideView() {
  return (
    <article className="mx-auto flex max-w-2xl flex-col gap-5">
      <header>
        <p className="text-sm text-muted-foreground">자세 안내</p>
        <h1 className="font-heading mt-1 text-3xl font-semibold">책상 앞에서 지킬 네 가지</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          실습실과 노트북 앞에서 반복되는 자세를 기준으로 적었습니다. 장비 없이 바로 확인할 수 있는 것만 담았습니다.
        </p>
      </header>
      <DeskCheck />
      <ol className="flex flex-col gap-3">
        {RULES.map((rule, index) => (
          <li key={rule.title} className="rounded-3xl bg-card p-5 ring-1 ring-foreground/10">
            <p className="text-xs font-medium text-primary">0{index + 1}</p>
            <h2 className="font-heading mt-1 text-xl font-semibold">{rule.title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{rule.detail}</p>
          </li>
        ))}
      </ol>
      <aside className="rounded-3xl bg-accent px-5 py-4 text-sm leading-6 text-accent-foreground">
        목지킴이는 참고용 습관 도구입니다. 저림이 팔로 퍼지거나, 두통이 따라오거나, 통증이 하루를 넘기면 동작을 멈추고 진료를 우선하세요.
      </aside>
    </article>
  )
}
