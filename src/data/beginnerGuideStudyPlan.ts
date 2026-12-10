export const studyPlan = [
  { week: '1', modules: [{ id: 'security-basics', title: 'Security fundamentals' }, { id: 'ag-ve-web', title: 'Networking, Linux and the web' }], output: 'A risk register and a diagram of a browser request.' },
  { week: '2', modules: [{ id: 'olay-inceleme', title: 'Detection and response' }, { id: 'data-skills', title: 'Logs, SQL and Python' }], output: 'A phishing triage ticket and a checked sign-in count.' },
  { week: '3', modules: [{ id: 'soc-laboratuvari', title: 'Defensive lab' }, { id: 'application-security', title: 'Application security' }, { id: 'cloud-and-ai', title: 'Cloud, supply chain and AI' }], output: 'Choose one module. Produce a lab diagram, permission matrix or cloud trust-boundary diagram.' },
  { week: '4', modules: [{ id: 'capstone', title: 'Capstone investigation' }, { id: 'careers', title: 'Risk, governance and careers' }], output: 'An evidence-based incident brief and a portfolio note linked to a role.' },
];

export const courseComparisons = [
  { title: 'Open University · OpenLearn', path: 'https://www.open.edu/openlearn/digital-computing/introduction-cyber-security-stay-safe-online/content-section-overview', focus: 'Online safety and security literacy', approach: 'Eight weeks with practical activities and quizzes. Start with the personal security material for a general introduction.' },
  { title: 'Cisco Networking Academy', path: 'https://www.netacad.com/courses/networking-basics', focus: 'Networking foundations', approach: 'Use Networking Basics if IP addressing, devices and network services need more practice. Cisco’s introductory cybersecurity course covers personal and organizational security.' },
  { title: 'Microsoft Learn', path: 'https://learn.microsoft.com/en-us/training/paths/describe-basic-concepts-of-cybersecurity/', focus: 'Security, identity and device concepts', approach: 'Six modules to build a vocabulary for threats, cryptography, identity, network, device and application protections.' },
  { title: 'TryHackMe · Pre Security', path: 'https://tryhackme.com/path/outline/presecurity', focus: 'Guided technical fundamentals', approach: 'Structured introductions to how computers, networks and the web work. Start with the computing and networking material if the terminology is new.' },
  { title: 'Google Cybersecurity Certificate', path: 'https://grow.google/certificates/cybersecurity/', focus: 'Analyst workflows and data skills', approach: 'A longer program covering risk, networks, Linux, SQL, detection and Python. Review the curriculum if you want to explore analyst work in depth.' },
  { title: 'ISC2 · Certified in Cybersecurity outline', path: 'https://www.isc2.org/certifications/cc/cc-certification-exam-outline', focus: 'Knowledge coverage', approach: 'Use the domains as a self-assessment checklist, including security principles, governance, identity, networking, cloud and incident response.' },
];

export const capstoneEvents = [
  { time: '09:01', account: 'sam', source: 'managed laptop', outcome: 'Failed' },
  { time: '09:02', account: 'sam', source: 'managed laptop', outcome: 'Success' },
  { time: '09:12', account: 'lee', source: 'unfamiliar device', outcome: 'Failed' },
  { time: '09:13', account: 'lee', source: 'unfamiliar device', outcome: 'Failed' },
  { time: '09:14', account: 'lee', source: 'unfamiliar device', outcome: 'Success' },
  { time: '09:17', account: 'lee', source: 'managed laptop', outcome: 'Success' },
];
