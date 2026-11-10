import { PostureDashboard } from "@/components/posture-dashboard"
import { PostureMonitor } from "@/components/posture-monitor"

export default function PosturePage() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <PostureMonitor />
      <PostureDashboard />
    </div>
  )
}
