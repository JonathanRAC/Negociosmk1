const {test}=require('node:test');const a=require('node:assert/strict');const fs=require('node:fs');
test('ten module routes exist',()=>{for(const k of ['budget','salary','fixed','saving','debt','receivable','university','simulator','premium','notifications'])a.ok(fs.existsSync(`app/modules/${k}.tsx`));});
test('dark default configured',()=>{a.equal(require('../app.json').expo.userInterfaceStyle,'dark');a.match(fs.readFileSync('src/components/Screen.tsx','utf8'),/dark:true/);});
