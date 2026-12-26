export type CareStatus = 'At risk' | 'Follow-up' | 'Stable';
export type CareEntry = {
  recordedFor: string;
  time: number;
  kind: 'Daily record' | 'Check-up';
  note: string;
};
export type Child = {
  id: string;
  initials: string;
  age: number;
  height: string;
  weight: string;
  allergies: string;
  condition: string;
  medicine: string;
  last: string;
  next: string;
  status: CareStatus;
  entries: CareEntry[];
};
export function isoDate(date: Date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}
export function isDate(text: string) {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(text) &&
    Number.isFinite(Date.parse(text)) &&
    new Date(text).toISOString().slice(0, 10) === text
  );
}
export function seedChildren(now: Date): Child[] {
  function day(offset: number) {
    const date = new Date(now);
    date.setDate(now.getDate() + offset);
    return isoDate(date);
  }
  return [
    {
      id: 'NC-014',
      initials: 'LM',
      age: 6,
      height: '115',
      weight: '18.2',
      allergies: 'None recorded',
      condition: 'Low appetite noted at breakfast',
      medicine: 'Vitamin D · Morning',
      last: day(-7),
      next: day(7),
      status: 'At risk',
      entries: [],
    },
    {
      id: 'NC-021',
      initials: 'SC',
      age: 8,
      height: '126',
      weight: '24',
      allergies: 'Peanuts',
      condition: 'Activity log due for review',
      medicine: 'None recorded',
      last: day(-14),
      next: day(0),
      status: 'Follow-up',
      entries: [],
    },
    {
      id: 'NC-033',
      initials: 'ED',
      age: 5,
      height: '108',
      weight: '17',
      allergies: 'None recorded',
      condition: 'Routine follow-up scheduled',
      medicine: 'None recorded',
      last: day(-20),
      next: day(0),
      status: 'Follow-up',
      entries: [],
    },
  ];
}
export type Supply = {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  description: string;
  posted: string;
  status: 'Open' | 'Partially fulfilled' | 'Closed';
};
export type Support = {
  id: string;
  donor: string;
  item: string;
  details: string;
  state: 'Verified' | 'Pending' | 'Received' | 'Needs review';
  money: boolean;
};
export function attention(children: Child[], supplies: Supply[]) {
  const risk = children.filter((x) => x.status === 'At risk');
  const follow = children.filter((x) => x.status === 'Follow-up');
  return {
    risk,
    follow,
    total: risk.length + follow.length,
    open: supplies.filter((x) => x.status !== 'Closed'),
  };
}
