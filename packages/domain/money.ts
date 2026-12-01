export function minor(text:string, exponent=2):number {
 const s=text.trim().replace(',','.'); if(!/^\d+(\.\d+)?$/.test(s)) throw Error('Monto inválido');
 const [a='',b='']=s.split('.'); if(b.length>exponent) throw Error('Demasiados decimales');
 const n=Number(a+b.padEnd(exponent,'0')); if(!Number.isSafeInteger(n)||n<=0) throw Error('Monto fuera de rango'); return n;
}
export function add(a:number,b:number){const n=a+b;if(!Number.isSafeInteger(n))throw Error('Saldo fuera de rango');return n;}
export function available(balance:number,reserved:number){return add(balance,-reserved);}
export function dueDate(year:number,month:number,day:number){const d=Math.min(day,new Date(Date.UTC(year,month,0)).getUTCDate());return `${year}-${String(month).padStart(2,'0')}-${String(d).padStart(2,'0')}`;}
