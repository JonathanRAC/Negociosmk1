export function reserveDelta(balance:number,reserved:number,delta:number){
 if(![balance,reserved,delta].every(Number.isSafeInteger)||reserved<0||delta===0)throw Error('Reserva inválida');
 const next=reserved+delta;if(!Number.isSafeInteger(next)||next<0)throw Error('Retiro superior a la reserva');
 if(delta>0&&next>balance)throw Error('Saldo libre insuficiente');return next;
}
