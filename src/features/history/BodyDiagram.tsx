import type { Muscle } from '../../data/types'
import { muscleLabel } from '../../shared/lib/format'

type MusclePaths = ReadonlyArray<readonly [Muscle, string]>

// Every path draws the left half of a 100x212 figure; Figure mirrors it.
const BODY =
  'M50 24H44V32C40 35 32 36 28 39C22 42 21 50 20 58C18 68 15 78 13 90L9 108C7 113 9 119 12 118C15 117 16 112 17 107C21 96 25 86 28 74L30 62C31 74 33 82 33 90C31 98 30 104 30 112C29 128 32 142 34 152C32 164 33 178 37 194L35 204C35 207 44 207 44 203V194C46 180 47 168 45 154C47 142 49 130 50 116Z'

const OUTER_SHOULDER = 'M33 37.6C26.5 39 22 45 21.5 54C23 54 24.5 53 25.8 52C26 46 28.5 41 33 37.6Z'
const INNER_SHOULDER = 'M36 37C30.5 40.5 27.3 45.5 27 51C28.8 49.5 30 47.8 31 46C32 42 34 39 36 37Z'
const UPPER_ARM = 'M21 56C24 56 27 54 29.5 50C30 59 28 68 26 74L18.5 73C19 67 20 61 21 56Z'
const FOREARM = 'M18 75.5L25.5 76.5C23 87 20 96 16.5 105L11 104C13 94 15 85 18 75.5Z'

const FRONT: MusclePaths = [
  ['side-delts', OUTER_SHOULDER],
  ['front-delts', INNER_SHOULDER],
  ['upper-chest', 'M49.2 40L37 39C34.5 41 32.8 44 32 47C38 47.5 44 47 49.2 45Z'],
  ['mid-chest', 'M49.2 46.5C44 48.5 38 49 31.6 48.5C31.2 50 31 52 31 54C34 60 43 60 49.2 56Z'],
  ['biceps', UPPER_ARM],
  ['forearms', FOREARM],
  ['abs', 'M41 61H49.2V69H41Z'],
  ['abs', 'M41 70.5H49.2V78.5H41Z'],
  ['abs', 'M41 80H49.2V88H41Z'],
  ['abs', 'M41 89.5H49.2V106C45 103 42 97 41 89.5Z'],
  ['obliques', 'M39.5 61L32.5 58.5C32.5 70 34 78 35 87L39.5 94Z'],
  ['quads', 'M34 95C38 101 44 108 48 113C48 126 46 138 44 149H36C32 134 30 113 34 95Z'],
  // From the front only the edges of the calves show, either side of the shin.
  ['calves', 'M35 156C34 166 34.6 174 36.4 182C37.4 173 37.2 164 36.8 156Z'],
  ['calves', 'M44 156C45.4 166 44.8 174 43.4 182C42 173 41.8 164 42.2 156Z'],
]

const BACK: MusclePaths = [
  ['traps', 'M49.2 27H45.5V33.5L37.5 37.5L49.2 61Z'],
  ['upper-back', 'M35 42L48 64H49.2V67.5L32.7 54C32.8 50 33.5 46 35 42Z'],
  ['lats', 'M32.7 56L49.2 69.5V84L36 78C34 71 32.8 63 32.7 56Z'],
  ['lower-back', 'M49.2 86L36.5 80.5L35.5 90L49.2 96Z'],
  ['side-delts', OUTER_SHOULDER],
  ['rear-delts', INNER_SHOULDER],
  ['triceps', UPPER_ARM],
  ['forearms', FOREARM],
  ['glutes', 'M49.2 98L35 92C31 98 31 108 33 114C40 118 47 115 49.2 110Z'],
  ['hamstrings', 'M33 117C38 120 44 119 48 116C48 128 46 139 44 149H36C33 138 32 127 33 117Z'],
  ['calves', 'M35 156H44C45.5 168 44 180 43 192H38C35 180 34 168 35 156Z'],
]

export function BodyDiagram({ targeted }: { targeted: ReadonlySet<Muscle> }) {
  const label =
    targeted.size === 0
      ? 'Body diagram, no muscles targeted'
      : `Body diagram, targeted muscles: ${[...targeted].map(muscleLabel).join(', ')}`

  return (
    <div role="img" aria-label={label} className="grid grid-cols-2 gap-2">
      <Figure title="Front" muscles={FRONT} targeted={targeted} />
      <Figure title="Back" muscles={BACK} targeted={targeted} />
    </div>
  )
}

function Figure({
  title,
  muscles,
  targeted,
}: {
  title: string
  muscles: MusclePaths
  targeted: ReadonlySet<Muscle>
}) {
  const half = (
    <>
      <path d={BODY} className="fill-zinc-800" />
      {muscles.map(([muscle, d]) => (
        <path
          key={d}
          d={d}
          data-muscle={muscle}
          className={targeted.has(muscle) ? 'fill-lime-400' : 'fill-zinc-700'}
        />
      ))}
    </>
  )

  return (
    <div className="text-center">
      <svg viewBox="0 0 100 212" className="mx-auto h-64 w-full" aria-hidden="true">
        <ellipse cx="50" cy="14" rx="9" ry="11.5" className="fill-zinc-800" />
        <g>{half}</g>
        <g transform="translate(100 0) scale(-1 1)">{half}</g>
      </svg>
      <p className="mt-1 text-[11px] text-zinc-400">{title}</p>
    </div>
  )
}
