import { OwnerAccessGate } from '@/features/access/OwnerAccessGate.tsx'
import { OwnerExperience } from '@/features/home/OwnerExperience.tsx'

export function OwnerSection() {
  return (
    <OwnerAccessGate>
      <OwnerExperience />
    </OwnerAccessGate>
  )
}
