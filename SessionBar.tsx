import { useState } from 'react';
import { TextInput, View } from 'react-native';
import { EVENTS } from '../core/scramble';
import { useStore } from '../store';
import { Btn, C, confirmDelete, s } from '../ui';

export default function SessionBar() {
  const { sessions, session, selectSession, addSession, renameSession, removeSession } = useStore();
  const [name, setName] = useState('');
  const [event, setEvent] = useState('3x3');
  const submit = (action: (n: string) => void) => { if (name.trim()) { action(name.trim()); setName(''); } };
  return (
    <View>
      <View style={s.row}>
        {sessions.map((x) => <Btn key={x.id} label={`${x.name} (${x.event})`} on={x.id === session} onPress={() => selectSession(x.id)} />)}
      </View>
      <View style={s.row}>
        <TextInput value={name} onChangeText={setName} placeholder="Tên session" placeholderTextColor={C.dim} style={[s.btn, s.text, { minWidth: 140 }]} />
        <Btn label={event} onPress={() => setEvent(EVENTS[(EVENTS.indexOf(event) + 1) % EVENTS.length])} />
        <Btn label="Tạo" onPress={() => submit((n) => addSession(n, event))} />
        <Btn label="Đổi tên" onPress={() => submit(renameSession)} />
        {session !== 1 && <Btn label="Xóa session" onPress={() => confirmDelete(removeSession, 'Xóa session và mọi solve trong đó?')} />}
      </View>
    </View>
  );
}
