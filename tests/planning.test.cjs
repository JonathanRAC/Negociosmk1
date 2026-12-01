const {test}=require('node:test');const a=require('node:assert/strict');const {validDate,allocation,purchase}=require('../packages/domain/planning.ts');
test('calendar validation',()=>{a.equal(validDate('2028-02-29'),'2028-02-29');a.throws(()=>validDate('2027-02-29'));});
test('fixed before percentages, no over-allocation',()=>{a.deepEqual(allocation(1000,[{id:'p',basisPoints:5000},{id:'f',fixed:600}]),[{id:'f',amount:600},{id:'p',amount:200}]);a.throws(()=>allocation(100,[{id:'a',fixed:10},{id:'a',fixed:20}]));});
test('purchase respects reservations',()=>{a.deepEqual(purchase(1000,700,400,10),{remaining:-100,affordable:false,daily:0});});
