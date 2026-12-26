import { Inbox } from '../../messages/Inbox';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { Routes } from '../DonorNavigator';
import { useDonor } from '../DonorSession';
export function MessagesScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<Routes>>();
  const { threads, markRead } = useDonor();
  return (
    <Inbox
      subtitle="Conversations with the Children’s Home"
      threads={threads}
      open={(id) => {
        markRead(id);
        navigation.navigate('Chat', { id });
      }}
    />
  );
}
