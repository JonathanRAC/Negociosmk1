const {test}=require('node:test');const assert=require('node:assert/strict');const {minor,add,available,dueDate}=require('../packages/domain/money.ts');
test('exact minor units',()=>{assert.equal(minor('12,34'),1234);assert.equal(minor('0.01'),1);assert.equal(minor('100',0),100);});
test('reject invalid amounts',()=>{for(const x of ['0','-1','1.001','1e4','9007199254740992'])assert.throws(()=>minor(x));});
test('safe arithmetic',()=>{assert.equal(available(400000,240000),160000);assert.throws(()=>add(Number.MAX_SAFE_INTEGER,1));});
test('monthly due dates',()=>{assert.equal(dueDate(2028,2,31),'2028-02-29');assert.equal(dueDate(2027,2,31),'2027-02-28');});
