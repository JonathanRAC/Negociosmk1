import {useState} from 'react';
import {Alert} from 'react-native';
import * as Crypto from 'expo-crypto';
import {Screen,Panel,Copy,Action,Metric} from './Screen';
import {useData,Field,today,format} from './FinanceScreens';
import {allocation} from '../../packages/domain/planning';
import {minor} from '../../packages/domain/money';
export function Allocation(){
 const d=useData(),[rules,R]=useState<Record<string,string>>({}),[preview,P]=useState<{id:string;amount:number}[]>([]),[error,E]=useState('');
 const month=today().slice(0,7),free=d.accounts.filter(a=>a.currency==='BOB').reduce((s,a)=>s+a.balance,0)-(d.reserves.find(x=>x.currency==='BOB')?.reserved??0);
 const compute=(available:number)=>allocation(available,d.categories.filter(c=>c.kind==='expense'&&rules[c.id]?.trim()).map(c=>({id:c.id,fixed:minor(rules[c.id]!)})));
 return <Screen back title="Distribución automática"><Panel hero><Metric label="Saldo menos reservas de ahorro BOB" value={format(free,'BOB')}/><Copy muted>No descuenta obligaciones automáticamente. Esta función crea límites, no reservas.</Copy></Panel>
 <Panel>{d.categories.filter(c=>c.kind==='expense').map(c=><Field key={c.id} label={'Límite deseado: '+c.name} value={rules[c.id]??''} set={v=>{R(old=>({...old,[c.id]:v}));P([]);}}/>)}<Action title="Calcular distribución" onPress={()=>{try{P(compute(free));E('');}catch(e){E(String(e));P([]);}}}/></Panel>
 {preview.length>0&&<Panel>{preview.map(x=><Copy key={x.id}>{d.categories.find(c=>c.id===x.id)?.name}: {format(x.amount,'BOB')}</Copy>)}<Action disabled={d.busy} title="Guardar límites del mes" onPress={()=>Alert.alert('Confirmar límites','Se reemplazarán los límites de las categorías seleccionadas con asignación positiva. No se reserva dinero.',[{text:'Cancelar',style:'cancel'},{text:'Confirmar',onPress:()=>void d.run(async()=>{await d.db.withExclusiveTransactionAsync(async t=>{const b=await t.getFirstAsync<{n:number}>("SELECT COALESCE(SUM(CASE WHEN m.id IS NULL THEN 0 WHEN m.destination=a.id THEN m.amount WHEN m.kind IN ('income','opening','capital_in') THEN m.amount ELSE -m.amount END),0) n FROM accounts a LEFT JOIN financial_movements_local m ON m.account=a.id OR m.destination=a.id WHERE a.currency='BOB'");const r=await t.getFirstAsync<{n:number}>("SELECT COALESCE(SUM(s.delta),0) n FROM saving_actions s JOIN saving_goals g ON g.id=s.goal_id JOIN accounts a ON a.id=g.account_id WHERE a.currency='BOB'");const current=compute((b?.n??0)-(r?.n??0));if(JSON.stringify(current)!==JSON.stringify(preview))throw Error('El saldo cambió; calcula nuevamente');for(const x of current.filter(x=>x.amount>0))await t.runAsync('INSERT INTO budgets_local VALUES(?,?,?,?,?) ON CONFLICT(category,currency,month) DO UPDATE SET amount=excluded.amount',Crypto.randomUUID(),x.id,'BOB',month,x.amount);});P([]);})}])}/></Panel>}<Copy>{error||d.error}</Copy></Screen>;
}
