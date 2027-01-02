import { Link } from 'react-router-dom'
import type { RestActivity } from '../../data/types'
import { activityDetails, restKindLabel } from '../../domain/restActivities'

export function RestActivityList({ activities }: { activities: RestActivity[] }) {
  return (
    <ul className="space-y-1">
      {activities.map((activity) => (
        <li key={activity.id}>
          <Link
            to={`/rest/${activity.kind}/${activity.id}`}
            className="flex min-h-11 items-center justify-between gap-3"
          >
            <span className="min-w-0">
              <span className="block text-sm text-sky-300">{restKindLabel(activity.kind)}</span>
              <span className="block text-sm text-zinc-300">{activityDetails(activity)}</span>
            </span>
            <span className="shrink-0 text-sm text-zinc-400">Edit</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
