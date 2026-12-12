export const contactEmail = 'contact@gallipoli.xyz';

export function teamEmailLink(subject?: string, body?: string) {
  const address = `mailto:${contactEmail}`;
  if (!subject) return address;
  const query = `subject=${encodeURIComponent(subject)}`;
  return `${address}?${query}${body ? `&body=${encodeURIComponent(body.replace(/\r?\n/g, '\r\n'))}` : ''}`;
}

export const careerApplicationLink = teamEmailLink(
  'Gallipoli Career Matching Program application',
  'Hello Gallipoli team,\n\nI would like to apply to the Career Matching Program.\n\nName:\nCybersecurity interests and career goals:\nRelevant experience or portfolio (optional):\n\nThank you.',
);

export const careerInquiryLink = teamEmailLink(
  'Career Matching Program application access',
  'Hello Gallipoli team,\n\nI cannot open the Career Matching Program form. Could you tell me how to apply?\n\nThank you.',
);
