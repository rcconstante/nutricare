import { createContext, useContext, type ReactNode } from 'react';
import { Text, View } from 'react-native';
import { preview, ready } from './cloud/client';
import { useCloud } from './cloud/useCloud';
import { usePreviewData } from './Preview';

type Data = ReturnType<typeof useCloud> | ReturnType<typeof usePreviewData>;
const Context = createContext<Data | null>(null);
function Local({ children }: { children: ReactNode }) {
  const data = usePreviewData();
  return <Context.Provider value={data}>{children}</Context.Provider>;
}
function Connected({ children }: { children: ReactNode }) {
  const data = useCloud();
  return <Context.Provider value={data}>{children}</Context.Provider>;
}
export function DataProvider({ children }: { children: ReactNode }) {
  if (preview) return <Local>{children}</Local>;
  if (!ready)
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: 32 }}>
        <Text accessibilityRole="alert">
          NutriCare is not configured. Contact the administrator to set up
          Supabase.
        </Text>
      </View>
    );
  return <Connected>{children}</Connected>;
}
export function useData() {
  const data = useContext(Context);
  if (!data) throw Error('Missing data provider');
  return data;
}
