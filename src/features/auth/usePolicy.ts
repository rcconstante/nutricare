import { useState, useEffect } from 'react';
import { loadDocument, type PolicyDocument, type Policy } from './policies';
export function usePolicy(policy?: Policy) {
  const [attempt, retry] = useState(0);
  const [document, setDocument] = useState<PolicyDocument | 'error' | null>(
    null,
  );
  useEffect(() => {
    if (!policy) return;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    let active = true;
    loadDocument(policy, controller.signal)
      .then((content) => {
        if (active) setDocument(content);
      })
      .catch(() => {
        if (active) setDocument('error');
      })
      .finally(() => clearTimeout(timer));
    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [attempt, policy]);

  return {
    document,
    reload: () => {
      setDocument(null);
      retry((n) => n + 1);
    },
  };
}
