import { INTRO_BEADS, LOOP_BEADS } from '../../utils/rosaryGeometry'

// Start at the crucifix and follow the strand towards the medal.
const opening = [...INTRO_BEADS].reverse()
export const beadMapping = [...opening, ...LOOP_BEADS].map(bead => ({
  beadId: bead.id,
  decadeNumber: bead.decade ?? null,
  kind: bead.kind,
  prayerId: bead.kind === 'large' ? 'our-father' as const : 'hail-mary' as const,
}))

export const physicalBeadOrder = beadMapping.map(bead => bead.beadId)
