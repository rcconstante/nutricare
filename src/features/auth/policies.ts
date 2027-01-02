export const pages = {
  'Privacy Policy': 'https://nutricare-playground.vercel.app/privacy',
  'Terms and Conditions': 'https://nutricare-playground.vercel.app/terms',
} as const;
export type Policy = keyof typeof pages;
export const privacyLinks = [
  ['Data subject rights', 'https://privacy.gov.ph/data-subject-rights/'],
  ['File a privacy complaint', 'https://privacy.gov.ph/file-a-complaint-2/'],
] as const;

export type PolicyDocument = {
  summary?: string[];
  updated: string;
  contact: string;
  sections: { heading: string; body: string }[];
};

function text(value: unknown, limit: number): value is string {
  return typeof value === 'string' && value.length <= limit && !!value.trim();
}

export function parseDocument(input: unknown, policy: Policy): PolicyDocument {
  const data = input as Partial<PolicyDocument> | null;
  if (
    !text(data?.updated, 80) ||
    (policy === 'Privacy Policy' &&
      (!Array.isArray(data.summary) ||
        !data.summary.length ||
        data.summary.length > 6 ||
        !data.summary.every((s) => text(s, 800)))) ||
    !text(data.contact, 254) ||
    !/^[a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(data.contact) ||
    !Array.isArray(data.sections) ||
    !data.sections.length ||
    data.sections.length > 100 ||
    !data.sections.every((s) => text(s?.heading, 160) && text(s?.body, 12000))
  )
    throw new Error('Invalid policy document');
  return {
    summary: data.summary,
    updated: data.updated,
    contact: data.contact,
    sections: data.sections,
  };
}

export async function loadDocument(policy: Policy, signal: AbortSignal) {
  const response = await fetch(pages[policy] + '.json', {
    signal,
    headers: { Accept: 'application/json', 'Cache-Control': 'no-cache' },
    credentials: 'omit',
  });
  if (!response.ok) throw new Error('Document unavailable');
  return parseDocument(await response.json(), policy);
}
