import {useState} from 'react';
import {Alert} from 'react-native';
import {Screen,Panel,Copy,Action,Metric} from './Screen';
import {useData,Field,Choices,today,format} from './FinanceScreens';
import {category,movement} from '../database/repositories/finance';
import {minor} from '../../packages/domain/money';
export function University(){
 const d=useData(),[account,A]=useState(''),[cat,C]=useState(''),[name,N]=useState(''),[amount,V]=useState(''),[day,D]=useState(today()),[month,M]=useState(today().slice(0,7));
 const categories=d.categories.filter(c=>c.kind==='expense'&&c.name.startsWith('Universidad: '));
 const a=d.accounts.find(x=>x.id===account);
 const rows=d.moves.filter(m=>m.kind==='expense'&&categories.some(c=>c.id===m.category)&&m.day.startsWith(month+'-'));
 return <Screen back title="Universidad"><Copy muted>Gastos académicos reales, incluidos en reportes y presupuestos. La agenda anterior no se convierte automáticamente.</Copy>
 <Panel><Field label="Periodo AAAA-MM" value={month} set={M}/>{['BOB','USD','EUR','BRL','JPY'].map(c=><Metric key={c} label={c} value={format(rows.filter(m=>d.accounts.find(a=>a.id===m.account)?.currency===c).reduce((s,m)=>s+m.amount,0),c)}/>)}</Panel>
 <Panel>{['Mensualidad','Matrícula','Materiales','Transporte'].map(n=><Action key={n} secondary disabled={d.busy||categories.some(c=>c.name==='Universidad: '+n)} title={'Crear categoría '+n} onPress={()=>void d.run(()=>category(d.db,'Universidad: '+n,'expense'))}/>)}
 <Copy>Cuenta</Copy><Choices items={d.accounts} value={account} set={A}/><Copy>Categoría académica</Copy><Choices items={categories} value={cat} set={C}/><Field label="Descripción" value={name} set={N}/><Field label={'Monto '+(a?.currency??'')} value={amount} set={V}/><Field label="Fecha AAAA-MM-DD" value={day} set={D}/>
 <Action disabled={d.busy} title="Registrar gasto académico" onPress={()=>Alert.alert('Confirmar gasto','Se descontará de la cuenta seleccionada.',[{text:'Cancelar',style:'cancel'},{text:'Confirmar',onPress:()=>void d.run(async()=>{if(!a||!categories.some(c=>c.id===cat))throw Error('Selecciona cuenta y categoría académica');await movement(d.db,{kind:'expense',account,destination:null,category:cat,amount:minor(amount,a.currency==='JPY'?0:2),day,description:name});V('');N('');})}])}/></Panel>
 {rows.map(m=><Panel key={m.id}><Copy>{m.day} · {m.description}</Copy><Copy>{format(m.amount,d.accounts.find(a=>a.id===m.account)?.currency??'BOB')}</Copy></Panel>)}<Copy>{d.error}</Copy></Screen>;
}
