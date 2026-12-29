// The places of Hollowstay as plain data: what is solid, who stands where, what can be used, what is said.
// Solid boxes: [x0, z0, x1, z1, look]. Looks are painted in view/sets.js.
export const PLACES = [{
  id: 'tollgate', next: 'row', name: 'TOLLGATE LANDING', aim: 'Find the clerk who paid the eleven claims.', start: [3, 0], end: 148, exit: 'office',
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
}, {
  id: 'row', name: 'LANTERN ROW', aim: 'Find the rigger who asked people to move.', start: [3, 0], end: 146,
  solids: [
    [-6, -3, 34, 0, 'street'], [-7, 0, -6, 30, 'wall'], [34, -3, 35, 4.6, 'street'], [35, -3, 64, 4.6, 'street'], [62, 4.6, 63, 14, 'gate', 'gate'], [62, 14, 63, 30, 'wall'], [64, -3, 80, 4.6, 'street'],
    [84, 3.9, 88, 4.6, 'crumble'], [92.5, 3.9, 96.5, 4.6, 'crumble'], [101, 3.9, 105, 4.6, 'crumble'], [109.5, -3, 152, 4.6, 'street'], [118, 4.6, 119.2, 6.2, 'crate'], [152, 4.6, 153, 30, 'wall'],
  ],
  lifts: [],
  uses: [
    { id: 'nessa', x: 20, z: 0, k: 'talk', label: 'Talk to Nessa Hale', who: 'Nessa Hale' },
    { id: 'notice', x: 45, z: 4.6, k: 'read', label: 'Read the notice', say: ['NOTICE. This street has been bought by the Halden & Rook Mutual. Tenants have nine days. Stamped today, nine days ago.'] },
    { id: 'latch', x: 67, z: 4.6, k: 'far', label: 'Throw the plumb at the latch', open: 'gate' },
    { id: 'bell', x: 136, z: 4.6, k: 'far', label: 'Ring the far bell', bell: 1 },
    { id: 'tib', x: 143, z: 4.6, k: 'talk', label: 'Talk to Tib', who: 'Tib' },
  ],
  foes: [['bailiff', 74, 4.6, { mode: 'patrol', range: 3.5 }], ['bailiff', 125, 4.6, {}], ['bailiff', 130, 4.6, {}]],
  checks: [3, 38, 56, 78, 111, 138], exit: 'tib',
  talk: {
    nessa: [['Nessa Hale', 'You are from the Mutual. Your coat says so, and so does your face.'], ['Odile', 'I am here about your claim.'], ['Nessa Hale', 'The money came before the crack in the wall did. An old man put his ear to the plaster and told me: take it, and go.'], ['Odile', 'And yet you stayed.'], ['Nessa Hale', 'My mother is on the top floor. Move her yourself.'], ['Nessa Hale', 'If the bailiffs have shut the gate, that reel on your belt throws further than you would think.']],
    tib: [['Tib', 'Are you going to arrest Ansel?'], ['Odile', 'I measure things. I do not arrest people. Where is he?'], ['Tib', 'He listens to the cables. He says number Four is singing flat.'], ['Odile', 'Every address on my list hangs from Stay Four.'], ['Tib', 'Then you had better go through the Works. The front way has guards on it.']],
  },
}, {
  id: 'works', name: 'COUNTERWEIGHT WORKS', aim: 'Cross the Works to the gardens above it.', start: [3, 0], end: 150,
  solids: [
    [-6, -3, 26, 0, 'iron'], [-7, 0, -6, 40, 'wall'], [32, -3, 50, 6, 'iron'], [50, -3, 66, 6, 'iron'], [72.4, -3, 92, 12, 'iron'], [78, 12, 79.2, 13.6, 'crate'],
    [92, 12, 93, 22, 'gate', 'press'], [92, 22, 93, 50, 'wall'], [92, -3, 118, 12, 'iron'], [122.5, 11.2, 126.5, 12, 'crumble'], [131, -3, 156, 12, 'iron'], [156, 12, 157, 50, 'wall'],
  ],
  lifts: [{ id: 'bucket', x0: 26.4, x1: 31.6, z: 0, to: 6, h: .5, v: 2, auto: 5 }, { id: 'hoist', x0: 66.4, x1: 72, z: 6, to: 12, h: .5, v: 2 }],
  jets: [{ x: 41, z: 6, on: 1.3, off: 2.1 }, { x: 47, z: 6, on: 1.3, off: 2.1, at: 1.7 }, { x: 108, z: 12, on: 1.2, off: 2.0 }],
  uses: [
    { id: 'chart', x: 18, z: 0, k: 'read', label: 'Read the load chart', say: ['STAY FOUR. Rated load: 900 tons. Load last year: 880. Load today: the figure has been scratched out with a pin.'] },
    { id: 'hoistlever', x: 63, z: 6, k: 'lever', label: 'Start the hoist', lift: 'hoist' },
    { id: 'pin', x: 84, z: 12, k: 'item', label: 'Take the brass pin', item: 'pin' },
    { id: 'presslock', x: 90, z: 12, k: 'lock', label: 'Open the press gate', open: 'press', need: 'pin', no: 'The latch has lost its pin. Something thin and brass would do.' },
    { id: 'foreman', x: 146, z: 12, k: 'talk', label: 'Talk to Forewoman Quist', who: 'Forewoman Quist' },
  ],
  foes: [['bailiff', 58, 6, {}], ['weigh', 88, 12, {}], ['porter', 112, 12, {}], ['bailiff', 137, 12, { mode: 'patrol', range: 3 }]],
  checks: [3, 34, 52, 74, 95, 133], exit: 'foreman',
  talk: { foreman: [['Forewoman Quist', 'You came up the hard way. Good. The easy way is watched.'], ['Odile', 'Somebody scratched out the load on Stay Four.'], ['Forewoman Quist', 'I did, before they could make me write a lie there. Three hundred tons went on it last winter, at night, in crates with your company stamp.'], ['Odile', 'What weighs three hundred tons?'], ['Forewoman Quist', 'Ask Ansel. He is in the gardens. Walk softly, he is listening.']] },
}, {
  id: 'gardens', name: 'BALLAST GARDENS', aim: 'Find out which cable is failing.', start: [3, 0], end: 122,
  solids: [
    [-6, -3, 30, 0, 'garden'], [-7, 0, -6, 40, 'wall'], [30, -3, 40, 3.2, 'garden'], [45, -3, 100, 3.2, 'garden'], [56, 3.2, 60, 8.0, 'tank'], [88, 3.2, 89, 13, 'gate', 'arbour'], [88, 13, 89, 40, 'wall'], [100, -3, 128, 3.2, 'garden'], [128, 3.2, 129, 40, 'wall'],
  ],
  lifts: [],
  uses: [
    { id: 'slate', x: 16, z: 0, k: 'read', label: 'Read the slate', say: ['"Three stays pass through this garden. Strike each with something heavy, and listen. Then pull the handle of the one that lies. A. T."'] },
    { id: 'stay3', x: 50, z: 3.2, k: 'sound', label: 'Strike Stay Three', tone: 1, say: ['It rings high and clear, and it takes a long time to stop.'] },
    { id: 'stay4', x: 65, z: 3.2, k: 'sound', label: 'Strike Stay Four', tone: 0, say: ['It rings low, and stops almost at once, like a cup with a crack in it.'] },
    { id: 'stay5', x: 74, z: 3.2, k: 'sound', label: 'Strike Stay Five', tone: 1, say: ['It rings high and clear. A bird somewhere answers it.'] },
    { id: 'h3', x: 79, z: 3.2, k: 'answer', label: 'Pull handle Three', right: 0, no: 'Nothing moves. Stay Three rang clear.' }, { id: 'h4', x: 82, z: 3.2, k: 'answer', label: 'Pull handle Four', right: 1, open: 'arbour', needs: ['stay4'], no: 'I should strike the cables first, and be sure.' }, { id: 'h5', x: 85, z: 3.2, k: 'answer', label: 'Pull handle Five', right: 0, no: 'Nothing moves. Stay Five rang clear.' },
    { id: 'ansel', x: 116, z: 3.2, k: 'talk', label: 'Talk to Ansel Thrupp', who: 'Ansel Thrupp' },
  ],
  foes: [['kite', 36, 6.4, { range: 4 }], ['kite', 104, 6.4, { range: 4 }]],
  checks: [3, 46, 91], exit: 'ansel',
  talk: { ansel: [['Ansel Thrupp', 'You struck Four. I heard it from here. So now you know as well.'], ['Odile', 'You filed eleven false claims.'], ['Ansel Thrupp', 'I filed eleven early ones. Nobody would listen to an old rigger. But money, people listen to money. Seven families got out.'], ['Odile', 'What is on Stay Four, Ansel?'], ['Ansel Thrupp', 'Your own vault. Halden & Rook has never trusted a bank. Every coin the Mutual ever took hangs over Lantern Row.'], ['Odile', 'Director Venn must know that.'], ['Ansel Thrupp', 'She has the figures. She bought the street, because it is cheaper than moving the gold.']] },
}, {
  id: 'mutual', name: 'THE MUTUAL', aim: 'Find the true load ledger, and take it to Director Venn.', start: [3, 0], end: 150,
  solids: [
    [-6, -3, 40, 0, 'marble'], [-7, 0, -6, 40, 'wall'], [20, 0, 21.2, 1.6, 'desk'], [40, -3, 41, 5, 'marble'], [41, -3, 70, 5, 'marble'], [52, 5, 56, 10, 'shelf'], [60, 9.2, 68, 10, 'marble'], [70, -3, 96, 5, 'marble'], [80, 5, 81.2, 6.6, 'desk'], [96, 5, 97, 15, 'gate', 'archive'], [96, 15, 97, 40, 'wall'], [97, -3, 156, 5, 'marble'], [110, 5, 111.2, 6.6, 'desk'], [124, 5, 125.2, 6.6, 'desk'], [156, 5, 157, 40, 'wall'],
  ],
  lifts: [],
  uses: [
    { id: 'motto', x: 10, z: 0, k: 'read', label: 'Read the motto', say: ['HALDEN & ROOK MUTUAL. "We carry it, so that you need not." They mean the risk. I used to think so too.'] },
    { id: 'ledger', x: 64, z: 10, k: 'item', label: 'Take the load ledger', item: 'ledger' },
    { id: 'archivelock', x: 93, z: 5, k: 'lock', label: 'Show the ledger at the hatch', open: 'archive', need: 'ledger', no: '"Directors only, or anyone with the ledger." The ledger must be up among the shelves.' },
    { id: 'venn', x: 146, z: 5, k: 'talk', label: 'Face Director Venn', who: 'Director Venn' },
  ],
  foes: [['bailiff', 28, 0, {}], ['bailiff', 34, 0, {}], ['porter', 79, 5, {}], ['bailiff', 88, 5, {}], ['weigh', 104, 5, {}], ['second', 130, 5, { name: 'SABINE ORR' }]],
  checks: [3, 43, 69, 98, 115, 138], exit: 'venn',
  talk: { venn: [['Director Venn', 'Marrack. Thirty years, and never a claim out of order.'], ['Odile', 'Three hundred tons of gold, on a cable rated for the street below it.'], ['Director Venn', 'If I move the vault, everybody sees it move, and then everybody wants their money. The Mutual falls, and every pension with it.'], ['Odile', 'If you do not, Lantern Row falls. There are people in it.'], ['Director Venn', 'There were notices.'], ['Odile', 'I am filing a claim, Director. In person. At the top of Stay Four.']] },
}, {
  id: 'stay', name: 'STAY FOUR', aim: 'Climb above the clouds and decide what to let go.', start: [3, 0], end: 150,
  solids: [
    [-6, -3, 22, 0, 'rig'], [-7, 0, -6, 60, 'wall'], [22, -3, 30, 5, 'rig'], [35, 4.2, 39, 5, 'crumble'], [43.5, -3, 56, 5, 'rig'], [56, -3, 64, 10, 'rig'], [69.6, 9, 82, 15, 'rig'], [86.5, 14.2, 90.5, 15, 'crumble'], [95, 14.2, 99, 15, 'crumble'], [103.5, 9, 116, 15, 'rig'], [116, 9, 126, 20, 'rig'], [126, 9, 156, 20, 'rig'], [156, 20, 157, 60, 'wall'],
  ],
  lifts: [{ id: 'cage', x0: 64.3, x1: 69.3, z: 10, to: 15, h: .5, v: 2, auto: 5 }],
  jets: [{ x: 50, z: 5, on: 1.2, off: 2.0 }, { x: 76, z: 15, on: 1.2, off: 1.9 }],
  uses: [
    { id: 'plate', x: 12, z: 0, k: 'read', label: 'Read the brass plate', say: ['STAY FOUR, ANCHOR HEAD. Two release hooks. One holds the vault. One holds Lantern Row. Never touch either.'] },
    { id: 'hookvault', x: 146, z: 20, k: 'end', label: 'Let the vault go', end: 'vault' }, { id: 'hookrow', x: 151, z: 20, k: 'end', label: 'Hold the vault, and empty the Row by hand', end: 'row' },
  ],
  foes: [['kite', 28, 8.2, { range: 3 }], ['bailiff', 60, 10, {}], ['weigh', 111, 15, {}], ['second', 136, 20, { name: 'LUCAN PELL' }]],
  checks: [3, 45, 58, 71, 105, 128],
  talk: {},
}];
export const ENDINGS = {
  vault: ['The hook opens. Three hundred tons of other people\'s money goes down into the plum-coloured dark, and never lands.', 'All along Lantern Row the lamps swing once, and settle. The city rises by the breadth of a hand.', 'The Mutual closed on the Monday. By the Friday the riggers had opened a new one, with one rule: every weight is written down where people can read it.', 'Odile Marrack filed the last claim herself. Cause of loss: honesty. Paid in full, and on time.'],
  row: ['She leaves both hooks shut, and rings the storm bell with her own two hands until all of Lantern Row is awake.', 'It takes the whole night. Nessa carries her mother. Tib carries the cat. Ansel goes last, with one palm on the wall, listening.', 'At first light Stay Four lets go. The street falls empty, and it takes the vault down with it.', 'Nobody was hurt. In the box marked CAUSE, Odile wrote one word, and underlined it twice: "Known."'],
};
