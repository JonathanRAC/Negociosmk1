const test=require('node:test'),a=require('node:assert/strict');const {settle}=require('../packages/domain/debts.ts');
test('capital e interés separados',()=>a.deepEqual(settle(100,30,5),{remaining:70,total:35}));
test('interés no reduce capital',()=>a.equal(settle(100,0,5).remaining,100));
test('rechaza exceso y montos inválidos',()=>{for(const v of [[100,101,0],[100,-1,2],[100,0,0],[100,1.5,0],[0,0,1]])a.throws(()=>settle(...v));});
