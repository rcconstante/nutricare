import { Image, View, Pressable, Text } from 'react-native';
import { CheckIcon, BuildingLibraryIcon } from 'react-native-heroicons/outline';
import { COLORS as c } from '../../../theme/tokens';
import { methods, type Method } from '../model';
import { ui as s } from '../../../theme/ui';
function PaymentIcon({ method }: { method: Method }) {
  if (method === 'Bank transfer')
    return (
      <View style={s.icon}>
        <BuildingLibraryIcon size={24} color={c.primary} />
      </View>
    );
  return (
    <View
      style={[
        s.icon,
        {
          backgroundColor: method === 'Maya' ? '#080C10' : 'white',
          borderRadius: 12,
          overflow: 'hidden',
        },
      ]}
    >
      <Image
        resizeMode="contain"
        style={{ width: method === 'Maya' ? 36 : 44, height: 44 }}
        source={
          method === 'Maya'
            ? require('../../../../assets/maya.png')
            : require('../../../../assets/gcash.png')
        }
      />
    </View>
  );
}
export function PaymentMethods({
  method,
  setMethod,
}: {
  method: Method;
  setMethod: (value: Method) => void;
}) {
  return (
    <View accessibilityRole="radiogroup" style={{ gap: 10 }}>
      {methods.map((option) => (
        <Pressable
          key={option}
          accessibilityRole="radio"
          accessibilityState={{ checked: method === option }}
          onPress={() => setMethod(option)}
          style={[
            s.card,
            s.row,
            { padding: 11 },
            option === method && s.active,
          ]}
        >
          <PaymentIcon method={option} />
          <Text style={[s.heading, { flex: 1 }]}>{option}</Text>
          {option === method && <CheckIcon size={21} color={c.primary} />}
        </Pressable>
      ))}
    </View>
  );
}
