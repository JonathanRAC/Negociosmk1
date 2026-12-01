const test=require('node:test'),a=require('node:assert/strict');const {paymentRemaining,budgetUsage}=require('../packages/domain/obligations.ts');
test('pagos parciales y límite',()=>{a.equal(paymentRemaining(100,20,30),50);a.throws(()=>paymentRemaining(100,90,11));});
test('sueldo único y completo',()=>{a.equal(paymentRemaining(100,0,100,true),0);a.throws(()=>paymentRemaining(100,0,50,true));a.throws(()=>paymentRemaining(100,100,100,true));});
test('presupuesto excedido',()=>{a.deepEqual(budgetUsage(100,120),{remaining:-20,exceeded:true});});
