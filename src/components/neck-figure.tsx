import type { Pose } from "@/lib/mokjikimi"
import { cn } from "cn"

const tilt: Record<Pose, string> = {
  tuck: "translate-y-1",
  left: "-rotate-12",
  right: "rotate-12",
  "turn-left": "-rotate-6 -translate-x-1",
  "turn-right": "rotate-6 translate-x-1",
  shrug: "-translate-y-2",
  open: "translate-y-0.5",
  gaze: "translate-y-0",
}

export function NeckFigure({
  pose = "gaze",
  className,
}: {
  pose?: Pose
  className?: string
}) {
  return (
    <svg
      viewBox="0 0 160 180"
      className={cn("h-40 w-36 text-primary", className)}
      aria-hidden="true"
    >
      <path
        d="M28 150c14-22 28-30 52-30s38 8 52 30"
        fill="none"
        stroke="currentColor"
        strokeWidth="8"
        strokeLinecap="round"
        className={cn("origin-center transition-transform", pose === "shrug" && "-translate-y-2")}
      />
      <path
        d="M68 122c2 18 4 28 12 36"
        fill="none"
        stroke="currentColor"
        strokeWidth="7"
        strokeLinecap="round"
        opacity="0.55"
      />
      <g className={cn("origin-[80px_78px] transition-transform duration-500", tilt[pose])}>
        <circle cx="80" cy="62" r="28" fill="currentColor" opacity="0.16" />
        <circle cx="80" cy="62" r="22" fill="none" stroke="currentColor" strokeWidth="6" />
        <path
          d="M62 70c6 8 30 8 36 0"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.7"
        />
      </g>
      {pose === "gaze" ? (
        <path
          d="M112 48h28"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.45"
        />
      ) : null}
    </svg>
  )
}
