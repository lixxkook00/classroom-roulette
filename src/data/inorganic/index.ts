import type { Lesson } from '../organic/types'
import { KHTN8_BAI02 } from './lessons/khtn8-bai02-phan-ung'
import { KHTN8_BAI03 } from './lessons/khtn8-bai03-mol'
import { KHTN8_BAI04 } from './lessons/khtn8-bai04-dung-dich'
import { KHTN8_BAI05 } from './lessons/khtn8-bai05-bao-toan'
import { KHTN8_BAI06 } from './lessons/khtn8-bai06-tinh-theo-pthh'
import { KHTN8_BAI07 } from './lessons/khtn8-bai07-toc-do'
import { KHTN8_BAI08 } from './lessons/khtn8-bai08-acid'
import { KHTN8_BAI09 } from './lessons/khtn8-bai09-base'
import { KHTN8_BAI10 } from './lessons/khtn8-bai10-oxide'
import { KHTN8_BAI11 } from './lessons/khtn8-bai11-muoi'
import { KHTN8_BAI12 } from './lessons/khtn8-bai12-phan-bon'
import { KHTN9_BAI18 } from './lessons/khtn9-bai18-kim-loai'
import { KHTN9_BAI19 } from './lessons/khtn9-bai19-day-hoat-dong'
import { KHTN9_BAI20 } from './lessons/khtn9-bai20-tach-kim-loai'
import { KHTN9_BAI21 } from './lessons/khtn9-bai21-phi-kim'
import { KHTN9_BAI33 } from './lessons/khtn9-bai33-vo-trai-dat'
import { KHTN9_BAI34 } from './lessons/khtn9-bai34-da-voi-silicate'
import { KHTN9_BAI35 } from './lessons/khtn9-bai35-carbon'

/**
 * Lessons in the "Lab vô cơ" tab, in menu order (KHTN 8 and 9, Kết nối tri thức).
 * To add one: copy a file in ./lessons, change the content, import it here and add it to the list.
 */
export const INORGANIC_LESSONS: Lesson[] = [
  // KHTN 8 — Chương 1: Phản ứng hoá học
  KHTN8_BAI02,
  KHTN8_BAI03,
  KHTN8_BAI04,
  KHTN8_BAI05,
  KHTN8_BAI06,
  KHTN8_BAI07,
  // KHTN 8 — Chương 2: Một số hợp chất thông dụng
  KHTN8_BAI08,
  KHTN8_BAI09,
  KHTN8_BAI10,
  KHTN8_BAI11,
  KHTN8_BAI12,
  // KHTN 9 — Chương 6: Kim loại. Sự khác nhau cơ bản giữa phi kim và kim loại
  KHTN9_BAI18,
  KHTN9_BAI19,
  KHTN9_BAI20,
  KHTN9_BAI21,
  // KHTN 9 — Chương 10: Khai thác tài nguyên từ vỏ Trái Đất
  KHTN9_BAI33,
  KHTN9_BAI34,
  KHTN9_BAI35,
]

export { INORGANIC_MOLECULES } from './molecules'
