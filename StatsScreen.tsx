import { useMemo, useState } from 'react';
import { FlatList, Share, Text, TextInput, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { useStore } from '../store';
import { averageOf, best, bestAverage, fmt, result, summary, worst } from '../core/stats';
import Charts from '../components/Charts';
import SessionBar from '../components/SessionBar';
import { Btn, C, confirmDelete, s } from '../ui';

export default function StatsScreen() {
  const { solves, addSolve, setPenalty, remove } = useStore();
  const [input, setInput] = useState('');

  const rows = useMemo(() => {
    const x = summary(solves);
    return [
      ['Tổng solve', String(solves.length)],
      ['Best', fmt(best(solves))], ['Worst', fmt(worst(solves))],
      ['Mean', fmt(x.mean)], ['Median', fmt(x.median)], ['Độ lệch chuẩn', fmt(x.sd)],
      ...[5, 12, 50, 100].map((n) => [`Ao${n} / tốt nhất`, `${fmt(averageOf(solves, n))} / ${fmt(bestAverage(solves, n))}`]),
    ];
  }, [solves]);

  const add = () => {
    const v = Number(input.replace(',', '.'));
    if (v > 0 && Number.isFinite(v)) { addSolve(Math.round(v * 1000), 'OK', ''); setInput(''); }
  };

  const exportCsv = () =>
    Share.share({
      message: ['date,time,penalty,scramble', ...solves.map((v) =>
        `${new Date(v.createdAt).toISOString()},${(v.ms / 1000).toFixed(3)},${v.penalty},"${v.scramble}"`)].join('\n'),
    });

  return (
    <FlatList
      data={solves}
      keyExtractor={(v) => String(v.id)}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={
        <View>
          <SessionBar />
          <Charts solves={solves} />
          <View style={s.card}>
            {rows.map(([k, v]) => (
              <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 }}>
                <Text style={[s.text, { color: C.dim }]}>{k}</Text>
                <Text style={s.text}>{v}</Text>
              </View>
            ))}
          </View>
          <View style={s.row}>
            <TextInput value={input} onChangeText={setInput} keyboardType="decimal-pad"
              placeholder="Thời gian (giây)" placeholderTextColor={C.dim} style={[s.btn, s.text, { minWidth: 160 }]} />
            <Btn label="Thêm" onPress={add} />
            <Btn label="Xuất CSV" onPress={exportCsv} />
          </View>
        </View>
      }
      ListEmptyComponent={<Text style={s.dim}>Chưa có lần giải nào. Bấm giờ ở tab Timer.</Text>}
      renderItem={({ item }) => (
        <View style={s.card}>
          <Text style={[s.text, { fontSize: 26 }]}>{fmt(result(item))}{item.penalty === '+2' ? '+' : ''}</Text>
          <Text style={[s.text, { color: C.dim }]}>{new Date(item.createdAt).toLocaleString('vi-VN')}</Text>
          <Text style={s.text} onLongPress={() => Clipboard.setStringAsync(item.scramble)}>{item.scramble || 'Nhập tay'}</Text>
          <View style={[s.row, { justifyContent: 'flex-start', paddingHorizontal: 0 }]}>
            {(['+2', 'DNF'] as const).map((p) => (
              <Btn key={p} label={p} on={item.penalty === p} onPress={() => setPenalty(item.id, item.penalty === p ? 'OK' : p)} />
            ))}
            <Btn label="Xóa" onPress={() => confirmDelete(() => remove(item.id))} />
          </View>
        </View>
      )}
    />
  );
}
