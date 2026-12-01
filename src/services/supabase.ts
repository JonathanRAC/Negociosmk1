import 'react-native-url-polyfill/auto';
import {createClient} from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import {getBackendConfig} from '../config/env';
// Chunk storage avoids the platform's per-value size limit.
const storage={async getItem(k:string){const n=await SecureStore.getItemAsync(k+'.count');if(!n)return null;let s='';for(let i=0;i<Number(n);i++){const part=await SecureStore.getItemAsync(k+'.'+i);if(part===null)return null;s+=part;}return s;},async removeItem(k:string){const n=Number(await SecureStore.getItemAsync(k+'.count')||0);await SecureStore.deleteItemAsync(k+'.count');for(let i=0;i<n;i++)await SecureStore.deleteItemAsync(k+'.'+i);},async setItem(k:string,v:string){await this.removeItem(k);const parts=v.match(/[\s\S]{1,1000}/g)||[];for(const [i,part] of parts.entries())await SecureStore.setItemAsync(k+'.'+i,part);await SecureStore.setItemAsync(k+'.count',String(parts.length));}};
export function createBackendClient(){const c=getBackendConfig();return c?createClient(c.url,c.key,{auth:{storage,persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}}):null;}
export const backend=createBackendClient();
