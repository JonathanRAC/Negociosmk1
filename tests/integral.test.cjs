const {test}=require('node:test');const a=require('node:assert/strict');const fs=require('node:fs');
test('60 named views in registry',()=>{const s=fs.readFileSync('src/components/Integral.tsx','utf8').split('export const sections=')[1].split(';')[0];const rows=Function('return '+s)();a.equal(rows.reduce((n,r)=>n+r.length-1,0),60);a.equal(new Set(rows.flatMap(r=>r.slice(1))).size,60);});
test('dynamic route and confirmation modal exist',()=>{a.ok(fs.existsSync('app/views/[id].tsx'));a.match(fs.readFileSync('src/components/Integral.tsx','utf8'),/<Modal visible=\{modal\}/);});
