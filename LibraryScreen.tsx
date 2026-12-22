import { useState } from 'react';
import { FlatList, Text, TextInput, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import CaseDiagram from '../components/CaseDiagram';
import { CASES, TWO_LOOK } from '../core/algs';
import { caseState } from '../core/cube';
import { listFavorites, setFavorite } from '../data/db';
import { Btn, C, s } from '../ui';

export default function LibraryScreen({ onView }: { onView: (alg: string) => void }) {
  const [set, setSet] = useState<'OLL' | 'PLL' | '2-Look'>('OLL');
  const [query, setQuery] = useState('');
  const [favOnly, setFavOnly] = useState(false);
  const [favs, setFavs] = useState(listFavorites);
  const [copied, setCopied] = useState('');
  const q = query.trim().toLowerCase();
  const data = (set === '2-Look' ? TWO_LOOK : CASES.filter((c) => c.set === set)).filter((c) => (!favOnly || favs.includes(c.id)) && `${c.name} ${c.alg}`.toLowerCase().includes(q));

  return (
    <View style={{ flex: 1 }}>
      <View style={s.row}>
        <Btn label="OLL" on={set === 'OLL'} onPress={() => setSet('OLL')} />
        <Btn label="PLL" on={set === 'PLL'} onPress={() => setSet('PLL')} />
        <Btn label="2-Look" on={set === '2-Look'} onPress={() => setSet('2-Look')} />
        <Btn label="★ Yêu thích" on={favOnly} onPress={() => setFavOnly(!favOnly)} />
      </View>
      <TextInput value={query} onChangeText={setQuery} autoCorrect={false} autoCapitalize="none"
        placeholder="Tìm theo tên hoặc ký hiệu" placeholderTextColor={C.dim} style={[s.btn, s.text, { marginHorizontal: 12 }]} />
      <FlatList
        data={data}
        extraData={[favs, copied]}
        keyExtractor={(c) => c.id}
        ListEmptyComponent={<Text style={s.dim}>Không có công thức phù hợp.</Text>}
        renderItem={({ item }) => (
          <View style={[s.card, { flexDirection: 'row', gap: 14 }]}>
            <CaseDiagram state={caseState(item.alg)} oll={item.set === 'OLL'} />
            <View style={{ flex: 1, gap: 8 }}>
              <Text style={[s.text, { fontWeight: '600' }]}>{item.name}</Text>
              <Text style={s.text}>{item.alg}</Text>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Btn label="3D" onPress={() => onView(item.alg)} />
                <Btn label={favs.includes(item.id) ? '★' : '☆'} onPress={() => { setFavorite(item.id, !favs.includes(item.id)); setFavs(listFavorites()); }} />
                <Btn label={copied === item.id ? 'Đã chép' : 'Sao chép'} onPress={() => { Clipboard.setStringAsync(item.alg); setCopied(item.id); }} />
              </View>
            </View>
          </View>
        )}
      />
    </View>
  );
}
