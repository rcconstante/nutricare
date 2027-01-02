import { Text } from 'react-native';
import { ui } from '../theme/ui';
import type { Account } from '../features/wallets/accounts';

export function PledgeRecipient({ recipient }: { recipient?: Account }) {
  return (
    <Text style={ui.small} selectable>
      {recipient
        ? 'Recipient at submission: ' +
          recipient.name +
          ' (' +
          recipient.number +
          ')'
        : 'Original recipient unavailable. Check the transfer records.'}
    </Text>
  );
}
