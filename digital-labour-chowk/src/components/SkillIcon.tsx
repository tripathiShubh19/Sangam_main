import {
  BrickWall,
  Hammer,
  Paintbrush,
  Wrench,
  Zap,
  Axe,
  HardHat,
} from 'lucide-react'
import type { SkillId } from '../types'

export function SkillIcon({
  skill,
  className = 'size-7',
}: {
  skill: SkillId | string
  className?: string
}) {
  switch (skill) {
    case 'rajmistri':
      return <BrickWall className={className} strokeWidth={2.3} />
    case 'mazdoor':
      return <Hammer className={className} strokeWidth={2.3} />
    case 'painter':
      return <Paintbrush className={className} strokeWidth={2.3} />
    case 'plumber':
      return <Wrench className={className} strokeWidth={2.3} />
    case 'electrician':
      return <Zap className={className} strokeWidth={2.3} />
    case 'carpenter':
      return <Axe className={className} strokeWidth={2.3} />
    default:
      return <HardHat className={className} strokeWidth={2.3} />
  }
}
