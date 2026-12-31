export const termsPage = 'https://nutricare-playground.vercel.app/terms';

export type Terms = {
  updated: string;
  contact: string;
  sections: { heading: string; body: string }[];
};

function text(value: unknown, limit: number): value is string {
  return typeof value === 'string' && value.length <= limit && !!value.trim();
}

export function parseTerms(input: unknown): Terms {
  const data = input as Partial<Terms> | null;
  if (
    !text(data?.updated, 80) ||
    !text(data.contact, 254) ||
    !/^[a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(data.contact) ||
    !Array.isArray(data.sections) ||
    !data.sections.length ||
    data.sections.length > 100 ||
    !data.sections.every((s) => text(s?.heading, 160) && text(s?.body, 12000))
  )
    throw new Error('Invalid terms document');
  return {
    updated: data.updated,
    contact: data.contact,
    sections: data.sections,
  };
}

export async function loadTerms(signal: AbortSignal) {
  const response = await fetch(termsPage + '.json', {
    signal,
    headers: { Accept: 'application/json', 'Cache-Control': 'no-cache' },
    credentials: 'omit',
  });
  if (!response.ok) throw new Error('Terms unavailable');
  return parseTerms(await response.json());
}
