import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, useWindowDimensions, View } from 'react-native';
// @ts-ignore: cubejs không kèm khai báo kiểu
import Cube from 'cubejs';
import { COLORS } from '../components/CaseDiagram';
import { apply, normalize, SOLVED } from '../core/cube';
import { validate } from '../core/validate';
import { useStore } from '../store';
import { Btn, C, s } from '../ui';

let ready = false;
const EMPTY = [...SOLVED].map((c, i) => (i % 9 === 4 ? c : '?')).join('');
const NET = [[-1, 0, -1, -1], [4, 2, 1, 5], [-1, 3, -1, -1]]; // vị trí mặt URFDLB trên hình trải

export default function ResolverScreen({ onSolved }: { onSolved: (from: string, solution: string) => void }) {
  const [state, setState] = useState(EMPTY);
  const [brush, setBrush] = useState('U');
  const [text, setText] = useState('');
  const [status, setStatus] = useState('');
  const scramble = useStore((x) => x.scramble);
  const size = Math.floor((useWindowDimensions().width - 60) / 12);

  const paint = (i: number) => {
    if (i % 9 !== 4) setState(state.slice(0, i) + brush + state.slice(i + 1));
    setStatus('');
  };
  const load = (input: string) => {
    try { setState(/^[URFDLB]{54}$/.test(input) ? input : normalize(apply(SOLVED, input))); setStatus(''); }
    catch (e) { setStatus((e as Error).message); }
  };
  const solve = () => {
    const error = validate(state);
    if (error || state === SOLVED) { setStatus(error || 'Rubik đã hoàn thành'); return; }
    setStatus('Đang giải. Lần đầu phải tạo bảng tra nên màn hình có thể đứng một lúc.');
    setTimeout(() => {
      try {
        if (!ready) { Cube.initSolver(); ready = true; }
        const solution: string = Cube.fromString(state).solve().trim();
        if (apply(state, solution) !== SOLVED) throw new Error('Lời giải không qua được bước kiểm tra');
        setStatus('');
        onSolved(state, solution);
      } catch (e) { setStatus((e as Error).message); }
    }, 100);
  };

  return (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingVertical: 12 }}>
      <Text style={s.dim}>Giữ tâm vàng ở trên, tâm xanh lá phía trước. Chọn màu rồi chạm từng ô.</Text>
      <View style={{ alignSelf: 'center', marginVertical: 12 }}>
        {NET.map((row, y) => (
          <View key={y} style={{ flexDirection: 'row' }}>
            {row.map((f, x) => (
              <View key={x} style={{ width: size * 3 + 6, flexDirection: 'row', flexWrap: 'wrap', margin: 1 }}>
                {f >= 0 && Array.from({ length: 9 }, (_, k) => (
                  <Pressable key={k} onPress={() => paint(f * 9 + k)}
                    style={{ width: size, height: size, margin: 1, borderRadius: 3, backgroundColor: COLORS[state[f * 9 + k]] ?? '#4A5064' }} />
                ))}
              </View>
            ))}
          </View>
        ))}
      </View>
      <View style={s.row}>
        {[...'URFDLB'].map((c) => (
          <Pressable key={c} onPress={() => setBrush(c)}
            style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS[c], borderWidth: brush === c ? 5 : 0, borderColor: '#FF4FD8' }} />
        ))}
      </View>
      <View style={s.row}>
        <Btn label="Giải" onPress={solve} />
        <Btn label="Xóa màu" onPress={() => { setState(EMPTY); setStatus(''); }} />
        <Btn label="Lấy từ scramble" onPress={() => load(scramble)} />
      </View>
      {!!status && <Text style={[s.text, { textAlign: 'center', padding: 12 }]}>{status}</Text>}
      <View style={s.row}>
        <TextInput value={text} onChangeText={setText} autoCorrect={false} autoCapitalize="none"
          placeholder="54 ký tự URFDLB hoặc công thức" placeholderTextColor={C.dim} style={[s.btn, s.text, { flex: 1 }]} />
        <Btn label="Nạp" onPress={() => load(text.trim())} />
      </View>
    </ScrollView>
  );
}
