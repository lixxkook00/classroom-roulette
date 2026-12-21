// Checks the account data logic: saving to the cloud record and reading it back, and moving
// this device's classes into an account.  Run: npx tsx scripts/check-cloud.ts
import { emptyData, fromCloud, hasNewLocal, localItems, mergeLocal, toCloud } from '../src/cloud/merge'
import { DEMO_CLASS_NAME, parseBackup, type AppData } from '../src/store'

let failed = 0
function check(name: string, ok: boolean, detail?: unknown) {
  if (!ok) {
    failed++
    console.log('FAIL', name, detail ?? '')
  }
}

const student = (id: string, name: string) => ({ id, name, tested: false, lastTestedAt: null })
const record = (id: string) => ({ id, startedAt: '2026-12-01T09:00:00.000Z', endedAt: '2026-12-01T10:00:00.000Z', teams: [], winners: [], students: [] })

const local: AppData = {
  ...emptyData(),
  classes: [
    { id: 'demo', name: DEMO_CLASS_NAME, students: [student('d1', 'A')] },
    { id: 'c8', name: '8A', students: [student('s1', 'An'), student('s2', 'Bình')] },
    { id: 'c9', name: '9B', students: [student('s3', 'Chi')] },
  ],
  activeClassId: 'c9',
  mode: 'card',
  skipTested: false,
  questionSets: [{ id: 'q1', name: 'Chương 1', questions: [{ id: 'qq', text: 'H₂O?', answer: 'Nước' }] }],
  activeQuestionSetId: 'q1',
  elementSets: [{ id: 'e1', name: 'Kiềm', elements: [3, 11, 19] }],
  rounds: { c8: { setId: 'q1', startedAt: '2026-12-01T09:00:00.000Z', used: ['qq'], results: [] } },
  battleHistory: { c8: [record('b1'), record('b2')] as unknown as AppData['battleHistory'][string] },
}

// round trip
const cloud = toCloud(local)
check('history kept out of the main record', !cloud.main.includes('"b1"') && Object.keys(cloud.history).join() === 'c8')
const back = fromCloud({ main: cloud.main, history: cloud.history })
// Compared with the same data as a backup file would load it (both go through the same clean-up).
check('round trip restores everything', JSON.stringify(back) === JSON.stringify(parseBackup(JSON.stringify(local))), back)
check('round trip keeps both past battles', back?.battleHistory.c8?.length === 2)
check('missing record = new account', fromCloud({ main: null, history: {} }) === null)
check('damaged record is refused, not emptied', fromCloud({ main: '{oops', history: {} }) === null)

// what's offered
const items = localItems(local, emptyData())
check('offers 3 classes, 1 question set, 1 element set', items.classes.length === 3 && items.questionSets.length === 1 && items.elementSets.length === 1)
check('sample class flagged', items.classes[0].demo && !items.classes[1].demo)
check('battle count shown', items.classes[1].battles === 2)
check('fresh account: something to offer', hasNewLocal(local, emptyData()))
const onlyDemo = { ...local, classes: [local.classes[0]], questionSets: [], elementSets: [] }
check('only the sample class: nothing to nag about', !hasNewLocal(onlyDemo, emptyData()))

// first import into an empty account
const a1 = mergeLocal(emptyData(), local, { classes: ['c8'], questionSets: ['q1'], elementSets: [] })
check('picked class copied', a1.classes.map((c) => c.id).join() === 'c8')
check('its round and history come along', !!a1.rounds.c8 && a1.battleHistory.c8?.length === 2)
check('spin settings taken over by a fresh account', a1.mode === 'card' && a1.skipTested === false)
check('active class falls back to an imported one', a1.activeClassId === 'c8')
check('active question set taken over', a1.activeQuestionSetId === 'q1')
check('not-picked element set left out', a1.elementSets.length === 0)
check('nothing left to offer except 9B and the set', hasNewLocal(local, a1) && localItems(local, a1).classes[1].inAccount)

// round without its question set is dropped
const a2 = mergeLocal(emptyData(), local, { classes: ['c8'], questionSets: [], elementSets: [] })
check('round dropped when its question set stays behind', !a2.rounds.c8)

// importing into an account that already has classes
const account: AppData = { ...a1, mode: 'table', classes: [...a1.classes, { id: 'x', name: 'Lớp khác', students: [] }], activeClassId: 'x' }
const edited = { ...local, classes: local.classes.map((c) => (c.id === 'c8' ? { ...c, name: '8A (sửa)' } : c)) }
const a3 = mergeLocal(account, edited, { classes: ['c8', 'c9'], questionSets: [], elementSets: ['e1'] })
check('same id replaces, new id appended, order kept', a3.classes.map((c) => c.name).join('|') === '8A (sửa)|Lớp khác|9B', a3.classes.map((c) => c.name))
check('existing account keeps its own settings and active class', a3.mode === 'table' && a3.activeClassId === 'x')
check('9B has no history → none added', !a3.battleHistory.c9)
check('account input not mutated', account.classes.length === 2 && !account.elementSets.length)

if (failed) {
  console.log(`${failed} cloud checks failed`)
  process.exit(1)
}
console.log('All cloud checks OK')
