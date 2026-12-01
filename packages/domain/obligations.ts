export function paymentRemaining(total:number,paid:number,amount:number, salary=false){
 if(![total,paid,amount].every(Number.isSafeInteger)||total<=0||paid<0||amount<=0||paid>total||amount>total-paid||(salary&&(paid!==0||amount!==total)))throw Error('Pago inválido o duplicado');return total-paid-amount;
}
export function budgetUsage(limit:number,spent:number){if(![limit,spent].every(Number.isSafeInteger)||limit<=0||spent<0)throw Error('Presupuesto inválido');return {remaining:limit-spent,exceeded:spent>limit};}
