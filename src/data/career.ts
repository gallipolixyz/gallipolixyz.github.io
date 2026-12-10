export const contactEmail = 'contact@gallipoli.xyz';

export const careerApplicationLink = `mailto:${contactEmail}?subject=${encodeURIComponent('Gallipoli Career Matching Program application')}&body=${encodeURIComponent(
  'Hello Gallipoli team,\n\nI would like to apply to the Career Matching Program.\n\nName:\nCybersecurity interests and career goals:\nRelevant experience or portfolio (optional):\n\nThank you.'
)}`;

export const careerInquiryLink = `mailto:${contactEmail}?subject=${encodeURIComponent('Career Matching Program application access')}&body=${encodeURIComponent(
  'Hello Gallipoli team,\n\nI cannot open the Career Matching Program form. Could you tell me how to apply?\n\nThank you.'
)}`;
