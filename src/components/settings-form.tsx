"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { GOAL_OPTIONS, SCREEN_OPTIONS, type DailyGoal, type ScreenHours } from "@/lib/mokjikimi"
import { dispatch, useMokjikimi } from "@/lib/store"

const HOUR_LABEL: Record<ScreenHours, string> = {
  2: "2시간",
  4: "4시간",
  6: "6시간",
  8: "8시간+",
}

export function SettingsForm() {
  const { state } = useMokjikimi()
  const { profile } = state

  return (
    <form
      className="mx-auto flex max-w-lg flex-col gap-5"
      onSubmit={(event) => event.preventDefault()}
    >
      <header>
        <p className="text-sm text-muted-foreground">2주차 · 5주차</p>
        <h1 className="font-heading mt-1 text-3xl font-semibold">내 자리</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          이름, 하루 목표, 화면 시간, 소리를 이 브라우저에 저장합니다.
        </p>
      </header>

      <label className="block text-sm font-medium" htmlFor="profile-name">
        이름
        <Input
          id="profile-name"
          className="mt-2 h-11"
          maxLength={12}
          value={profile.name}
          placeholder="12자 이내"
          data-testid="settings-name"
          onChange={(event) => dispatch({ type: "setProfile", profile: { name: event.target.value } })}
        />
      </label>

      <fieldset>
        <legend className="text-sm font-medium">하루 3분 루틴 목표</legend>
        <div className="mt-2 flex gap-2">
          {GOAL_OPTIONS.map((goal) => (
            <Button
              key={goal}
              type="button"
              variant={profile.dailyGoal === goal ? "default" : "outline"}
              aria-pressed={profile.dailyGoal === goal}
              data-testid={`goal-${goal}`}
              onClick={() => dispatch({ type: "setProfile", profile: { dailyGoal: goal as DailyGoal } })}
            >
              {goal}회
            </Button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-medium">하루 화면 시간</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {SCREEN_OPTIONS.map((hours) => (
            <Button
              key={hours}
              type="button"
              variant={profile.screenHours === hours ? "default" : "outline"}
              aria-pressed={profile.screenHours === hours}
              data-testid={`hours-${hours}`}
              onClick={() =>
                dispatch({ type: "setProfile", profile: { screenHours: hours as ScreenHours } })
              }
            >
              {HOUR_LABEL[hours]}
            </Button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-medium">5주차 · 소리</legend>
        <Button
          type="button"
          className="mt-2"
          variant={profile.sound ? "default" : "outline"}
          aria-pressed={profile.sound}
          data-testid="sound-toggle"
          onClick={() => dispatch({ type: "setProfile", profile: { sound: !profile.sound } })}
        >
          {profile.sound ? "소리 켜짐" : "소리 꺼짐"}
        </Button>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          소리를 끄면 차임과 브라우저 알림이 멈추고, 화면 안내는 그대로 남습니다.
        </p>
      </fieldset>
    </form>
  )
}
