export const requests = [
  {
    id: 'formula',
    name: 'Infant formula, Stage 1',
    category: 'Milk',
    quantity: 50,
    unit: 'boxes',
    description: 'A two-week supply for infants in the Home’s care.',
    posted: 'Today, 8:40 AM',
    partial: true,
  },
  {
    id: 'medicine',
    name: 'Pediatric paracetamol',
    category: 'Medicine',
    quantity: 24,
    unit: 'bottles',
    description: 'Help replenish the clinic’s fever-care supplies.',
    posted: 'Yesterday',
    partial: false,
  },
  {
    id: 'vitamins',
    name: 'Children’s multivitamins',
    category: 'Vitamins',
    quantity: 120,
    unit: 'packs',
    description: 'Monthly nutrition support for school-age children.',
    posted: 'Yesterday',
    partial: false,
  },
] as const;
export type Need = Omit<import('../smc/model').Supply, 'status'> & {
  partial: boolean;
  reserved?: number;
};
export const methods = ['GCash', 'Maya', 'Bank transfer'] as const;
export type Method = (typeof methods)[number];
export type Gift = { id: string; requestId: Need['id']; createdAt: number } & (
  | { kind: 'items'; quantity: number }
  | {
      kind: 'money';
      centavos: number;
      method: Method;
      proofUri?: string;
      recipient?: { name: string; number: string };
    }
);
export type Message = { id: string; body: string; at: number; mine: boolean };
export type Thread = {
  id: string;
  name: string;
  initials: string;
  role: string;
  unread: boolean;
  messages: Message[];
};
const grouped = new Intl.NumberFormat('en-PH', {
  useGrouping: true,
  maximumFractionDigits: 0,
});
export function formatEntry(next: string, money: boolean): string | null {
  if (!next) return '';
  if (next.length > 20) return null;
  const digits = money ? next.replaceAll(',', '') : next;
  if (!/^\d{1,9}$/.test(digits)) return null;
  return money ? grouped.format(Number(digits)) : String(Number(digits));
}
export function parseValue(text: string, money: boolean, max: number) {
  const entry = text.trim();
  if (
    entry.includes(',') &&
    (!money || !/^\d{1,3}(,\d{3})+(\.\d{1,2})?$/.test(entry))
  )
    return 0;
  const raw = entry.replaceAll(',', '');
  if (money ? !/^\d{1,9}(\.\d{1,2})?$/.test(raw) : !/^\d+$/.test(raw)) return 0;
  const value = money ? Math.round(Number(raw) * 100) : Number(raw);
  return value > 0 && (money || value <= max) ? value : 0;
}
export const pesos = (centavos: number) =>
  '₱' +
  (centavos / 100).toLocaleString('en-PH', {
    useGrouping: true,
    minimumFractionDigits: centavos % 100 ? 2 : 0,
    maximumFractionDigits: 2,
  });
export const clock = (at: number) =>
  new Date(at).toLocaleTimeString('en-PH', {
    hour: 'numeric',
    minute: '2-digit',
  });
export function remaining(need: Need, gifts: Gift[]) {
  return (
    need.quantity -
    (need.reserved ?? 0) -
    gifts.reduce(
      (sum, g) =>
        sum + (g.requestId === need.id && g.kind === 'items' ? g.quantity : 0),
      0,
    )
  );
}
