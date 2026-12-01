export function settle(outstanding:number,principal:number,interest:number){
 if(![outstanding,principal,interest].every(Number.isSafeInteger)||outstanding<=0||principal<0||interest<0||principal>outstanding||principal+interest<=0||!Number.isSafeInteger(principal+interest))throw Error('Pago inválido');
 return {remaining:outstanding-principal,total:principal+interest};
}
