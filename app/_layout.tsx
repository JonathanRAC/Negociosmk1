import {FinanceProvider} from '../src/modules/auth/context';
import '../global.css';
import {Stack} from 'expo-router';
import {QueryClient,QueryClientProvider} from '@tanstack/react-query';
import {useTheme,usePalette} from '../src/components/Screen';
import {StatusBar} from 'expo-status-bar';
const queryClient=new QueryClient({defaultOptions:{queries:{retry:1,staleTime:30000}}});
export default function Layout(){const dark=useTheme(s=>s.dark),p=usePalette();return <QueryClientProvider client={queryClient}><StatusBar style={dark?"light":"dark"}/><FinanceProvider><Stack screenOptions={{headerShown:false,contentStyle:{backgroundColor:p.bg}}}><Stack.Screen name="(tabs)"/></Stack></FinanceProvider></QueryClientProvider>}
