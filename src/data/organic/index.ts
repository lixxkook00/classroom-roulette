import { BAI_22 } from './lessons/bai22-organic-compounds'
import { BAI_23 } from './lessons/bai23-alkane'
import { BAI_24 } from './lessons/bai24-alkene'
import { BAI_25 } from './lessons/bai25-fuels'
import { BAI_26 } from './lessons/bai26-ethylic-alcohol'
import { BAI_27 } from './lessons/bai27-acetic-acid'
import { BAI_28 } from './lessons/bai28-lipid'
import { BAI_29 } from './lessons/bai29-glucose-saccharose'
import { BAI_30 } from './lessons/bai30-starch-cellulose'
import { BAI_31 } from './lessons/bai31-protein'
import { BAI_32 } from './lessons/bai32-polymer'
import type { Lesson } from './types'
import { MOLECULES as ORGANIC_MOLECULES } from './molecules'
import { INORGANIC_MOLECULES } from '../inorganic/molecules'

/**
 * Lessons in the "Lab hữu cơ" tab, in menu order (KHTN 9, Kết nối tri thức, chapters 7–9).
 * To add one: copy a file in ./lessons, change the content, import it here and add it to the list.
 */
export const LESSONS: Lesson[] = [BAI_22, BAI_23, BAI_24, BAI_25, BAI_26, BAI_27, BAI_28, BAI_29, BAI_30, BAI_31, BAI_32]


/** Every ball-and-stick model, organic and inorganic, by id. */
export const MOLECULES = { ...ORGANIC_MOLECULES, ...INORGANIC_MOLECULES }
export { ORGANIC_MOLECULES }
export * from './types'
