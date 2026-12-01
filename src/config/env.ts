export function getBackendConfig() {
 const url = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim();
 const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
 if (!url || !key) return null;
 if (!url.startsWith('https://')) throw new Error('Supabase remoto requiere HTTPS');
 if (!key.startsWith('sb_publishable_')) throw new Error('Utiliza únicamente la clave publishable de Supabase');
 return {url,key};
}
