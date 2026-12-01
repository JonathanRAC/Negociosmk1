export type DebtDirection='payable'|'receivable';
export function debtOpening(direction:DebtDirection,amount:number,existing:boolean){
 if(!Number.isSafeInteger(amount)||amount<=0||!['payable','receivable'].includes(direction))throw Error('Invalid debt');
 const sign=direction==='payable'?-1:1;
 return {debt:sign*amount,cash:existing?0:-sign*amount,equity:existing?-sign*amount:0};
}
export function debtSettlement(direction:DebtDirection,remaining:number,principal:number,interest:number){
 if(!['payable','receivable'].includes(direction)||![remaining,principal,interest,principal+interest].every(Number.isSafeInteger)||remaining<=0||principal<0||interest<0||principal>remaining||principal+interest<=0)throw Error('Invalid settlement');
 const sign=direction==='payable'?-1:1;
 return {cash:sign*(principal+interest),debt:-sign*principal,interest:-sign*interest,remaining:remaining-principal};
}
