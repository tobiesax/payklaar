import {handle,empty} from './bot.mjs'
import assert from 'node:assert/strict'
let s=empty(),calls=0
const send=(text,id=1,type='private')=>handle(s,{text,chat:{id,type},from:{id}},'pin',async x=>{calls++;return 'Example '+x.idea})
assert.equal(await send('/start wrong'),undefined)
assert.equal(await send('/start pin',2,'group'),undefined)
await send('/start pin')
assert.equal(await send('/draft ignored',3),undefined)
assert.equal(calls,0)
await send('/feedback Short headlines')
await send('/draft Joburg plumbers')
await send('/approve 1')
await send('/revise 1 shorter')
assert.equal(s.drafts[0].status,'Approved')
assert.equal(s.drafts[1].status,'Draft')
await send('/results 1 300 12')
assert.match(await send('/report'),/25.00/)
assert.equal(calls,2)
console.log('Pairing, access, draft, approval, revision and reporting tests passed.')
