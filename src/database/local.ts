import * as SQLite from 'expo-sqlite';
import * as SecureStore from 'expo-secure-store';
import * as Crypto from 'expo-crypto';
export async function openLocal(user:string){
 if(!/^[a-f0-9-]{36}$/i.test(user))throw Error('Usuario inválido');
 const name='dbkey_'+user; let key=await SecureStore.getItemAsync(name); if(!key){key=Array.from(await Crypto.getRandomBytesAsync(32),b=>b.toString(16).padStart(2,'0')).join('');await SecureStore.setItemAsync(name,key);}
 if(!/^[a-f0-9]{64}$/.test(key))throw Error('Clave inválida');
 const db=await SQLite.openDatabaseAsync(`finance-${user}.db`);
 try {await db.execAsync(`PRAGMA key = "x'${key}'";`); const cipher=await db.getFirstAsync('PRAGMA cipher_version');if(!cipher)throw Error('SQLCipher no disponible');
 await db.execAsync(`PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL;
 CREATE TABLE IF NOT EXISTS accounts(id TEXT PRIMARY KEY,name TEXT NOT NULL,currency TEXT NOT NULL,type TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS categories(id TEXT PRIMARY KEY,name TEXT NOT NULL,kind TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS movements(id TEXT PRIMARY KEY,kind TEXT NOT NULL,account TEXT NOT NULL REFERENCES accounts(id),destination TEXT REFERENCES accounts(id),category TEXT REFERENCES categories(id),amount INTEGER NOT NULL CHECK(amount>0),day TEXT NOT NULL,description TEXT NOT NULL DEFAULT '');
 CREATE TABLE IF NOT EXISTS outbox(id TEXT PRIMARY KEY,rpc TEXT NOT NULL,payload TEXT NOT NULL,state TEXT NOT NULL DEFAULT 'pending',error TEXT,created INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS plans_local(id TEXT PRIMARY KEY,kind TEXT NOT NULL,name TEXT NOT NULL,amount INTEGER NOT NULL CHECK(amount>0),currency TEXT NOT NULL,due TEXT NOT NULL,done INTEGER NOT NULL DEFAULT 0);
 CREATE TABLE IF NOT EXISTS saving_goals(id TEXT PRIMARY KEY,name TEXT NOT NULL,account_id TEXT NOT NULL REFERENCES accounts(id),target INTEGER NOT NULL CHECK(target>0));
 CREATE TABLE IF NOT EXISTS saving_actions(id TEXT PRIMARY KEY,goal_id TEXT NOT NULL REFERENCES saving_goals(id),delta INTEGER NOT NULL CHECK(delta<>0),created INTEGER NOT NULL);
 CREATE INDEX IF NOT EXISTS saving_actions_goal ON saving_actions(goal_id);
 CREATE TABLE IF NOT EXISTS recurring_local(id TEXT PRIMARY KEY,kind TEXT NOT NULL CHECK(kind IN ('salary','fixed')),name TEXT NOT NULL,account TEXT NOT NULL REFERENCES accounts(id),category TEXT NOT NULL REFERENCES categories(id),amount INTEGER NOT NULL CHECK(amount>0),day INTEGER NOT NULL CHECK(day BETWEEN 1 AND 31),start_month TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS occurrences_local(id TEXT PRIMARY KEY,template TEXT NOT NULL REFERENCES recurring_local(id),due TEXT NOT NULL,amount INTEGER NOT NULL CHECK(amount>0),UNIQUE(template,due));
 CREATE TABLE IF NOT EXISTS occurrence_payments_local(movement TEXT PRIMARY KEY REFERENCES movements(id),occurrence TEXT NOT NULL REFERENCES occurrences_local(id),amount INTEGER NOT NULL CHECK(amount>0));
 CREATE TABLE IF NOT EXISTS budgets_local(id TEXT PRIMARY KEY,category TEXT NOT NULL REFERENCES categories(id),currency TEXT NOT NULL,month TEXT NOT NULL,amount INTEGER NOT NULL CHECK(amount>0),UNIQUE(category,currency,month));
 CREATE TABLE IF NOT EXISTS debts_local(id TEXT PRIMARY KEY,kind TEXT NOT NULL CHECK(kind IN ('debt','receivable')),name TEXT NOT NULL,account TEXT NOT NULL REFERENCES accounts(id),principal INTEGER NOT NULL CHECK(principal>0),day TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS debt_payments_local(id TEXT PRIMARY KEY,debt TEXT NOT NULL REFERENCES debts_local(id),principal INTEGER NOT NULL CHECK(principal>=0),interest INTEGER NOT NULL CHECK(interest>=0),day TEXT NOT NULL,CHECK(principal+interest>0));
 CREATE INDEX IF NOT EXISTS debt_payments_debt ON debt_payments_local(debt);
 CREATE TABLE IF NOT EXISTS debt_cash_local(id TEXT PRIMARY KEY, debt TEXT NOT NULL REFERENCES debts_local(id), payment TEXT REFERENCES debt_payments_local(id), kind TEXT NOT NULL CHECK(kind IN ('capital_in','capital_out','income','expense')), account TEXT NOT NULL REFERENCES accounts(id), amount INTEGER NOT NULL CHECK(amount>0), day TEXT NOT NULL, description TEXT NOT NULL);
 CREATE UNIQUE INDEX IF NOT EXISTS debt_cash_payment_kind ON debt_cash_local(payment,kind) WHERE payment IS NOT NULL;
 CREATE UNIQUE INDEX IF NOT EXISTS debt_cash_opening ON debt_cash_local(debt) WHERE payment IS NULL;
 CREATE VIEW IF NOT EXISTS financial_movements_local AS SELECT id,kind,account,destination,category,amount,day,description FROM movements UNION ALL SELECT id,kind,account,NULL,NULL,amount,day,description FROM debt_cash_local;
 PRAGMA user_version=5;`);return db;}catch(e){await db.closeAsync();throw e;}
}
export type DB=Awaited<ReturnType<typeof openLocal>>;
export async function enqueue(db:Pick<DB,"runAsync">,id:string,rpc:string,payload:object){await db.runAsync('INSERT INTO outbox(id,rpc,payload,created) VALUES(?,?,?,?)',id,rpc,JSON.stringify(payload),Date.now());}
