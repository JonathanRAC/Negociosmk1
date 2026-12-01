/** Reject conflicting immutable records rather than silently discarding remote data. */
export function assertSameRecord(local:Record<string,unknown>,remote:Record<string,unknown>){
 for(const key of Object.keys(remote)) if(local[key]!==remote[key]) throw Error(`Conflicto de sincronización: ${String(remote.id)} (${key})`);
}
export function snapshotAmount(value:unknown):number {
 if(typeof value!=='number'||!Number.isSafeInteger(value)||value<=0)throw Error('Importe remoto fuera de rango');return value;
}
