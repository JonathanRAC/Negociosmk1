import {useState} from 'react';
import {Screen,Panel,Copy,Metric} from './Screen';
import {useData,Field,today,format} from './FinanceScreens';
import {validDate} from '../../packages/domain/planning';
export function Periods(){const d=useData(),[month,M]=useState(today().slice(0,7));let valid=true;try{validDate(month+'-01')}catch{valid=false}
return <Screen back title="Periodos financieros"><Field label="Mes AAAA-MM" value={month} set={M}/><Copy muted>Historial recalculable; no bloquea movimientos anteriores.</Copy>{!valid?<Copy>Periodo inválido</Copy>:['BOB','USD','EUR','BRL','JPY'].map(c=>{const rows=d.moves.filter(m=>m.day.startsWith(month+'-')&&d.accounts.find(a=>a.id===m.account)?.currency===c);const income=rows.filter(m=>m.kind==='income').reduce((s,m)=>s+m.amount,0),expense=rows.filter(m=>m.kind==='expense').reduce((s,m)=>s+m.amount,0);return <Panel key={c}><Copy>{c}</Copy><Metric label="Ingresos" value={format(income,c)}/><Metric label="Gastos" value={format(expense,c)}/><Metric label="Flujo neto" value={format(income-expense,c)}/></Panel>})}<Copy>{d.error}</Copy></Screen>}
