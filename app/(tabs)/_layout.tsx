import {Tabs} from 'expo-router';
import {Text} from 'react-native';
import {usePalette} from '../../src/components/Screen';
export default function TabsLayout(){const p=usePalette();return <Tabs screenOptions={{headerShown:false,tabBarActiveTintColor:p.accent,tabBarInactiveTintColor:p.muted,tabBarStyle:{backgroundColor:p.panel,borderTopColor:p.line},sceneStyle:{backgroundColor:p.bg}}}>{(['index','movements','accounts','reports','more'] as const).map((name,i)=><Tabs.Screen key={name} name={name} options={{title:['Inicio','Movimientos','Cuentas','Reportes','Más'][i],tabBarIcon:({color})=><Text style={{color,fontSize:22}}>{['⌂','↔','▣','▥','⋯'][i]}</Text>}}/>)}</Tabs>}
