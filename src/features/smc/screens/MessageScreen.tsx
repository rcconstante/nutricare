import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { StackRoutes } from '../SmcTabs';
import { Inbox } from '../../messages/Inbox';
import { useStaff } from '../StaffSession';
export function MessageScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<StackRoutes>>();
  const { threads, read } = useStaff();
  return (
    <Inbox
      threads={threads}
      open={(id) => {
        read(id);
        navigation.navigate('StaffChat', { id });
      }}
      subtitle="Conversations with registered donors"
    />
  );
}
