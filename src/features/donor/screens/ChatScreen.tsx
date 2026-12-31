import { Conversation } from '../../messages/Conversation';
import { useDonor } from '../DonorSession';
export function ChatScreen({ id }: { id: string }) {
  const { threads, send, markRead } = useDonor();
  return (
    <Conversation
      thread={threads.find((t) => t.id === id)}
      send={send}
      markRead={markRead}
    />
  );
}
