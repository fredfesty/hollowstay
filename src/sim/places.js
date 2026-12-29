// The places of Hollowstay as plain data: what is solid, who stands where, what can be used, what is said.
// Solid boxes: [x0, z0, x1, z1, look]. Looks are painted in view/sets.js.
export const PLACES = [{
  id: 'tollgate', name: 'TOLLGATE LANDING', aim: 'Find the clerk who paid the eleven claims.', start: [3, 0], end: 150,
  solids: [
    [-6, -3, 30, 0, 'quay'], [-7, 0, -6, 30, 'wall'], [36.2, -3, 62, 0, 'quay'],
    [44, 0, 50, 1.5, 'crate'], [50, 0, 56, 5.2, 'freight'], [62, -3, 63, 2.4, 'quay'],
    [63, -3, 84, 2.4, 'quay'], [84, -3, 85, -2, 'quay'], [90.5, -3, 118, 2.4, 'quay'], [96, 2.4, 97.2, 4.0, 'crate'], [106, 2.4, 107.2, 4.0, 'crate'],
    [118, -3, 119, 7.6, 'quay'], [119, -3, 156, 7.6, 'quay'], [156, 7.6, 157, 30, 'wall'],
  ],
  // lifts are solid boxes that move between two heights when their lever is thrown
  lifts: [{ id: 'scale', x0: 84.6, x1: 90.2, z: -1.6, to: 2.4, h: .5, v: 1.6 }],
  uses: [
    { id: 'board', x: 12, z: 0, k: 'read', label: 'Read the arrivals board', say: ['ARRIVALS: 1. DEPARTURES: 212. Nobody is coming to Hollowstay this week except me.'] },
    { id: 'lever', x: 81, z: 2.4, k: 'lever', label: 'Pull the scale lever', lift: 'scale', need: 'tare', no: 'The lever is locked. It wants a brass tare weight in the pan, to prove the scale is honest.' },
    { id: 'tare', x: 53, z: 5.2, k: 'item', label: 'Take the tare weight', item: 'tare' },
    { id: 'office', x: 140, z: 7.6, k: 'talk', label: 'Knock at the pay window', who: 'Clerk Dov' },
  ],
  people: [
    { id: 'porteress', kind: 'odile', skip: 1, x: 21, z: 0 },
  ],
  foes: [['bailiff', 73, 2.4, { mode: 'patrol', range: 5 }], ['bailiff', 102, 2.4, {}], ['porter', 112, 2.4, {}]],
  checks: [3, 40, 66, 93, 124],
  talk: {
    office: [
      ['Odile', 'Eleven claims, all signed by you. The first building fell this morning.'], ['Clerk Dov', 'Then it was paid on time.'],
      ['Odile', 'It was paid nine days early.'], ['Clerk Dov', 'The forms were in order. I pay what is in order.'], ['Odile', 'Who brought them in?'],
      ['Clerk Dov', 'An old rigger. Hands like rope. He asked me which street I live on, and then he asked me to move.'],
    ],
  },
}];
