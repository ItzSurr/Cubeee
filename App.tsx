import { useState } from 'react';
import { Alert, Pressable, Share, Text, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import TimerScreen from './src/screens/TimerScreen';
import StatsScreen from './src/screens/StatsScreen';
import LibraryScreen from './src/screens/LibraryScreen';
import TrainerScreen from './src/screens/TrainerScreen';
import Cube3DScreen from './src/screens/Cube3DScreen';
import ResolverScreen from './src/screens/ResolverScreen';
import { backup, restore } from './src/data/db';
import { useStore } from './src/store';
import { Btn, C, s } from './src/ui';

const TABS = ['Timer', 'Luyện', 'C.thức', '3D', 'Thống kê', 'Giải', 'Cài đặt'] as const;
type Tab = (typeof TABS)[number];
function Settings() {
  const { inspection, setInspection, reload } = useStore();
  const save = () => { const data = backup(); Clipboard.setStringAsync(data); Share.share({ message: data }); };
  const load = () => Alert.alert('Thay toàn bộ dữ liệu hiện tại?', 'Dùng bản sao lưu đang có trong clipboard.', [
    { text: 'Giữ nguyên' },
    { text: 'Khôi phục', style: 'destructive', onPress: async () => {
      try { restore(await Clipboard.getStringAsync()); reload(); Alert.alert('Đã khôi phục'); }
      catch (e) { Alert.alert('Không khôi phục được', (e as Error).message); }
    } },
  ]);
  return (
    <View style={s.card}>
      <Text style={s.text}>Inspection: {inspection ? `${inspection} giây` : 'tắt'}</Text>
      <View style={s.row}>
        <Btn label="−1" onPress={() => setInspection(Math.max(0, inspection - 1))} />
        <Btn label="+1" onPress={() => setInspection(Math.min(60, inspection + 1))} />
        <Btn label="Tắt" on={!inspection} onPress={() => setInspection(0)} />
        <Btn label="15 giây (WCA)" on={inspection === 15} onPress={() => setInspection(15)} />
      </View>
      <View style={s.row}>
        <Btn label="Sao lưu" onPress={save} />
        <Btn label="Khôi phục" onPress={load} />
      </View>
    </View>
  );
}

export default function App() {
  const [tab, setTab] = useState<Tab>('Timer');
  const [busy, setBusy] = useState(false);
  const [demo, setDemo] = useState<{ alg: string; from?: string }>({ alg: '' });
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
        <StatusBar style="light" />
        <View style={{ flex: 1 }}>
          {tab === 'Timer' ? <TimerScreen onBusy={setBusy} />
            : tab === 'Thống kê' ? <StatsScreen />
            : tab === 'Cài đặt' ? <Settings />
            : tab === 'Luyện' ? <TrainerScreen />
            : tab === 'C.thức' ? <LibraryScreen onView={(alg) => { setDemo({ alg }); setTab('3D'); }} />
            : tab === '3D' ? <Cube3DScreen {...demo} />
            : <ResolverScreen onSolved={(from, alg) => { setDemo({ alg, from }); setTab('3D'); }} />}
        </View>
        {!busy && (
          <View style={{ flexDirection: 'row', backgroundColor: C.card }}>
            {TABS.map((t) => (
              <Pressable key={t} style={{ flex: 1, paddingVertical: 18 }} onPress={() => setTab(t)}>
                <Text numberOfLines={1} adjustsFontSizeToFit
                  style={{ fontSize: 12, textAlign: 'center', color: t === tab ? C.accent : C.dim }}>{t}</Text>
              </Pressable>
            ))}
          </View>
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
