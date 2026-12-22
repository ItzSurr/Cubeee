import { useRef, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import CaseDiagram from '../components/CaseDiagram';
import { CASES } from '../core/algs';
import { makeQuestion } from '../core/trainer';
import { logTraining, trainingStats } from '../data/db';
import { Btn, C, s } from '../ui';

export default function TrainerScreen() {
  const [set, setSet] = useState<'OLL' | 'PLL'>('PLL');
  const [wrongOnly, setWrongOnly] = useState(false);
  const [stats, setStats] = useState(trainingStats);
  const [q, setQ] = useState(() => makeQuestion('PLL', stats, false));
  const [picked, setPicked] = useState('');
  const shownAt = useRef(performance.now());
  const [time, setTime] = useState(0);

  const next = (nextSet = set, only = wrongOnly) => {
    setSet(nextSet);
    setWrongOnly(only);
    setQ(makeQuestion(nextSet, stats, only, q.answer.id));
    setPicked('');
    shownAt.current = performance.now();
  };
  const answer = (id: string) => {
    if (picked) return;
    const ms = Math.round(performance.now() - shownAt.current);
    setTime(ms);
    setPicked(id);
    logTraining(q.answer.id, id === q.answer.id, ms);
    setStats(trainingStats());
  };

  const mine = stats.filter((x) => CASES.some((c) => c.id === x.caseId && c.set === set));
  const n = mine.reduce((a, x) => a + x.n, 0);
  const ok = mine.reduce((a, x) => a + x.ok, 0);
  const avg = n ? mine.reduce((a, x) => a + x.ms * x.n, 0) / n / 1000 : 0;
  const weak = mine.filter((x) => x.ok < x.n).sort((a, b) => b.n - b.ok - (a.n - a.ok)).slice(0, 3)
    .map((x) => CASES.find((c) => c.id === x.caseId)!.name).join(', ');

  return (
    <ScrollView contentContainerStyle={{ alignItems: 'center', paddingBottom: 20 }}>
      <View style={s.row}>
        <Btn label="OLL" on={set === 'OLL'} onPress={() => next('OLL')} />
        <Btn label="PLL" on={set === 'PLL'} onPress={() => next('PLL')} />
        <Btn label="Chỉ ca từng sai" on={wrongOnly} onPress={() => next(set, !wrongOnly)} />
      </View>
      <Text style={s.dim}>
        {n ? `Đúng ${Math.round((ok / n) * 100)}% (${ok}/${n}), nhận diện TB ${avg.toFixed(1)} giây` : 'Chọn tên đúng của trường hợp bên dưới'}
      </Text>
      {!!weak && <Text style={s.dim}>Hay sai: {weak}</Text>}
      <View style={{ marginVertical: 16 }}>
        <CaseDiagram state={q.state} oll={set === 'OLL'} size={48} />
      </View>
      <View style={s.row}>
        {q.options.map((c) => (
          <Btn key={c.id} label={(picked && c.id === q.answer.id ? '✓ ' : picked === c.id ? '✗ ' : '') + c.name}
            on={!!picked && c.id === q.answer.id} onPress={() => answer(c.id)} />
        ))}
      </View>
      {!!picked && (
        <View style={{ alignItems: 'center', padding: 16, gap: 10 }}>
          <Text style={[s.text, { color: picked === q.answer.id ? C.green : C.red }]}>
            {picked === q.answer.id ? 'Đúng' : `Chưa đúng, đây là ${q.answer.name}`} ({(time / 1000).toFixed(1)} giây)
          </Text>
          <Text style={[s.text, { textAlign: 'center' }]}>{q.answer.alg}</Text>
          <Text style={s.dim}>Xoay tầng U / đổi hướng cầm cho khớp trước khi chạy công thức.</Text>
          <Btn label="Câu tiếp theo" onPress={() => next()} />
        </View>
      )}
    </ScrollView>
  );
}
