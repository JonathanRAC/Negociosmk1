const test=require('node:test');const assert=require('node:assert/strict');const {reserveDelta}=require('../packages/domain/reserves.ts');
test('aporte y retiro no modifican saldo',()=>{assert.equal(reserveDelta(1000,200,300),500);assert.equal(reserveDelta(1000,500,-100),400)});
test('rechaza sobreasignación y retiro excesivo',()=>{assert.throws(()=>reserveDelta(1000,900,101));assert.throws(()=>reserveDelta(1000,100,-101))});
test('permite liberar reserva en déficit',()=>assert.equal(reserveDelta(100,500,-100),400));
