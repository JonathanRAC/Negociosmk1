const test=require('node:test'); const assert=require('node:assert/strict'); const fs=require('node:fs');
const app=require('../app.json').expo; const pkg=require('../package.json');
test('Android y SQLCipher configurados',()=>{assert.equal(app.android.allowBackup,false);assert.ok(app.plugins.some(p=>Array.isArray(p)&&p[0]==='expo-sqlite'&&p[1].useSQLCipher));});
test('Router y rutas base',()=>{assert.equal(pkg.main,'expo-router/entry');for(const n of ['index','movements','accounts','reports','more'])assert.ok(fs.existsSync(`app/(tabs)/${n}.tsx`));});
test('Entorno sin secretos',()=>{assert.equal(fs.readFileSync('.env.example','utf8').trim(),'EXPO_PUBLIC_SUPABASE_URL=\nEXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=');assert.ok(fs.readFileSync('.gitignore','utf8').includes('.env\n'));});
