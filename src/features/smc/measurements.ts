export const metrics = {
  age: { label: 'Age', unit: 'years', step: 1, min: 0, max: 17 },
  height: { label: 'Height', unit: 'cm', step: 1, min: 0.01, max: 999.99 },
  weight: { label: 'Weight', unit: 'kg', step: 0.1, min: 0.01, max: 999.99 },
} as const;
export type Metric = keyof typeof metrics;

export function metricInput(key: Metric, raw: string) {
  if (raw === '') return '';
  if (key === 'age')
    return /^\d{1,2}$/.test(raw) && Number(raw) <= metrics.age.max ? raw : null;
  const value = raw.replace(',', '.');
  if (!/^\d{0,3}(?:\.\d{0,2})?$/.test(value)) return null;
  return value.startsWith('.') ? '0' + value : value;
}

export function adjustMetric(key: Metric, value: string, direction: -1 | 1) {
  const { min, max, step } = metrics[key];
  const next = Math.round((Number(value) + direction * step) * 100) / 100;
  return next < min || next > max || !Number.isFinite(next)
    ? null
    : String(next);
}
