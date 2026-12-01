const {test}=require('node:test');const assert=require('node:assert/strict');const {assertSameRecord,snapshotAmount}=require('../packages/domain/snapshot.ts');
test('identical snapshot is accepted',()=>assert.doesNotThrow(()=>assertSameRecord({id:'a',amount:10},{id:'a',amount:10})));
test('conflicting snapshot is rejected',()=>assert.throws(()=>assertSameRecord({id:'a',amount:10},{id:'a',amount:11}),/Conflicto/));
test('unsafe remote amounts rejected',()=>{for(const x of [0,-1,1.5,Number.MAX_SAFE_INTEGER+1,'10',null])assert.throws(()=>snapshotAmount(x));assert.equal(snapshotAmount(10),10)});
