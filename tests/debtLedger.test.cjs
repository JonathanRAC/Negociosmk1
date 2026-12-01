const {test}=require('node:test');const assert=require('node:assert/strict');const {debtOpening,debtSettlement}=require('../packages/domain/debtLedger.ts');
test('existing debt does not move cash',()=>assert.deepEqual(debtOpening('payable',1000,true),{debt:-1000,cash:0,equity:1000}));
test('loan disbursement balances',()=>{for(const d of ['payable','receivable']){const p=debtOpening(d,1000,false);assert.equal(p.cash+p.debt+p.equity,0);}});
test('principal and interest settle separately',()=>{for(const d of ['payable','receivable']){const p=debtSettlement(d,1000,300,20);assert.equal(p.cash+p.debt+p.interest,0);assert.equal(p.remaining,700);assert.equal(Math.abs(p.interest),20);}});
test('reject excessive principal and unsafe money',()=>{assert.throws(()=>debtSettlement('payable',100,101,0));assert.throws(()=>debtOpening('payable',Number.MAX_SAFE_INTEGER+1,false));});
