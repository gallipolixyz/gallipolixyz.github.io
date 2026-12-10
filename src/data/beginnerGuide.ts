import { blogs } from './blogs';
import { articlePath } from './routes';

export const beginnerGuide = {
  path: '/getting-started-in-cybersecurity/',
  title: 'Getting Started in Cybersecurity',
  description: 'A practical beginner roadmap from Gallipoli. Learn networking and Linux, practice investigating alerts, and explore application security, cloud security, and cybersecurity careers.',
};

type Source = { title: string; path: string; note: string; language?: 'en' | 'tr' };

function read(slug: string, title: string, note: string): Source {
  const article = blogs.find((entry) => entry.slug === slug);
  if (!article) throw new Error(`Missing beginner guide article: ${slug}`);
  return { title, path: articlePath(slug), note, language: article.language ?? 'tr' };
}

function watch(id: string, title: string, note: string, language: 'tr' | 'en' = 'tr'): Source {
  return { title, path: `https://www.youtube.com/watch?v=${id}`, note, language };
}

export const beginnerGuideSections = [
  {
    id: 'security-basics',
    outcome: "Explain how a control changes the likelihood or impact of a risk.",
    completion: "Your register distinguishes the asset, the threat and the weakness. Each improvement has an owner and a way to verify that it works.",
    question: "Which security property does an untested backup put at risk?",
    answer: "Availability. A restore test gives you evidence that you can recover the data. A backup can also protect integrity by providing a known good version.",
    title: 'Security fundamentals',
    introduction: 'Cybersecurity protects the confidentiality, integrity and availability of information and services. A threat can cause harm, a vulnerability is a weakness, and risk considers how likely harm is and how much it would matter. Controls reduce risk through prevention, detection and recovery. Encryption protects readable data, hashing produces a fingerprint for comparison, and digital signatures help verify who signed data and whether it changed.',
    exercise: 'Make a one-page risk register for your email, laptop and backups. For each asset, record a plausible threat, its impact, a control already in place and one improvement. Turn on a passkey or multifactor authentication for an account you own and confirm how you would recover access.',
    resources: [read('qr-kodlar-ve-quishing', 'QR codes and phishing', 'Recognize common warning signs and verify unexpected requests through a trusted channel.')],
    videos: [
      watch('bI5ZXXnpEbY', 'Cybersecurity culture', 'See how security habits become part of everyday work.'),
      watch('8WsSgUKh5c8', 'The psychology of cybersecurity', 'Explore research on how people make security decisions.'),
      watch('eb1v8ZooRmQ', 'Personal privacy and trackers', 'Understand what online tracking means for personal privacy.'),
    ],
    references: [
      { title: 'NCSC guidance for staying secure online', path: 'https://www.ncsc.gov.uk/collection/top-tips-for-staying-secure-online', note: 'Practical guidance on securing accounts, devices and data.' },
    ],
  },
  {
    id: 'ag-ve-web',
    outcome: "Trace a browser request and identify where a network, operating system or application problem could appear.",
    completion: "Your diagram shows name resolution, transport, encryption and HTTP in order. You can point to evidence from the Network panel and explain one file permission.",
    question: "Can an HTTPS website still return a 403 response?",
    answer: "Yes. TLS protects the connection. HTTP 403 means the server understood the request and refused access.",
    title: 'Networking, Linux and the web',
    introduction: 'Follow a browser request from DNS name resolution to encrypted transport and the HTTP response. Learn what IP addresses, ports, routers and firewalls do. Learn how DHCP assigns network settings, how TCP and UDP differ, and how to interpret a port in context. On Linux and Windows, locate files, permissions and event logs. Use Git to keep a record of changes.',
    exercise: 'Open your browser’s Network panel on this page and find the request method, response status and content type. Draw where DNS, TLS and HTTP fit. In a local Linux virtual machine, create a file, inspect its permissions and commit a short explanation to a local Git repository.',
    resources: [
      read('modern-web-nasil-calisir', 'How the modern web works', 'Follow the browser, DNS and server through a page load.'),
      read('network-devices', 'Network security devices', 'Compare firewalls, intrusion detection and prevention, and related controls.'),
      read('version-control-git-github', 'Git and GitHub', 'Learn commits, branches and collaboration.'),
      read('wireshark-ile-derin-ag-trafigi-analizi', 'Network traffic analysis with Wireshark', 'Learn how to read packet layers in a capture.'),
    ],
    videos: [
      watch('vkq0bPOpu5I', 'Networking 101, part 1', 'Start with networking concepts and vocabulary.'),
      watch('lBQ0oI7D5ig', 'Linux from zero, part 1', 'Begin the Linux series.'),
      watch('9jbwWz3j9k4', 'Linux from zero, part 2', 'Continue the Linux series.'),
      watch('a46vsrjZFWI', 'Linux from zero, part 3', 'Complete the three-part introduction.'),
      watch('-GTrfhnn2w8', 'How browsers work, part 1', 'Start the two-part browser series.'),
      watch('Q8FMS5o8_aM', 'How browsers work, part 2', 'Continue with browser internals.'),
      watch('g5Z0MhdCmgI', 'Secure web communication with HTTPS, part 1', 'Learn why encrypted transport matters.'),
      watch('Of1UYmvbyh0', 'Secure web communication with HTTPS, part 2', 'Continue the HTTPS series.'),
    ],
    references: [
      { title: 'MDN overview of HTTP', path: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview', note: 'Work through requests, responses, proxies and sessions.' },
      { title: 'Pro Git', path: 'https://git-scm.com/book/en/v2', note: 'Use the Git Basics chapter as a reference.' },
    ],
  },
  {
    id: 'olay-inceleme',
    outcome: "Turn several observations into a defensible decision about what to verify or escalate.",
    completion: "Your incident ticket includes an evidence source, timestamps with a time zone, a plausible alternative explanation and a next step.",
    question: "Does a single failed login establish that an account is compromised?",
    answer: "No. A typo, an expired password or an automated retry could explain it. Check related sign-ins, identity-provider details and the account owner’s report.",
    title: 'Detection, incident response and forensics',
    introduction: 'A security operations center (SOC) uses evidence from endpoints, networks, identity systems and applications to triage alerts. A SIEM brings events together for search and correlation. A useful incident record distinguishes observations from hypotheses and captures timestamps, scope and next actions.',
    exercise: 'Using the screenshots in the phishing article, list three observations and one alternative explanation. Write a short incident ticket with the evidence, what you would verify next and whom you would notify. Record timestamps with a time zone and use redacted evidence in anything you share.',
    resources: [
      read('blue-team-beginners-guide', 'Blue team beginner’s guide', 'Learn how defensive roles, telemetry and investigation fit together.'),
      read('phishing-email-analysis', 'Phishing email analysis', 'Practice interpreting message headers and visible clues.'),
      read('usb-bellek-windows-dijital-izler', 'USB evidence on Windows', 'Learn what device artifacts can tell an investigator.'),
      read('custom-log-source-normalization', 'Log source normalization', 'Explore how consistent fields make searches across different sources possible.'),
    ],
    videos: [
      watch('GhIVMuJB0fk', 'Phishing email analysis', 'See an example of a defensive email investigation.'),
      watch('34O7xJFtNxI', 'SOC operations and careers', 'Hear how SOC work and career development fit together.'),
      watch('eXItJWBqNaw', 'Splunk Training 101', 'Get familiar with a SIEM interface and log searches.'),
      watch('lsrujDqkfXU', 'Wireshark training', 'Get comfortable navigating and interpreting packet captures.'),
    ],
    references: [
      { title: 'NIST incident response recommendations', path: 'https://csrc.nist.gov/pubs/sp/800/61/r3/final', note: 'See how incident response fits into an organization’s cybersecurity risk management.' },
      { title: 'MITRE ATT&CK', path: 'https://attack.mitre.org/', note: 'Use a common vocabulary for observed behavior and its detection.' },
    ],
  },
  {
    id: 'data-skills',
    title: 'Logs, SQL and Python',
    outcome: 'Filter and summarize a small event dataset, then explain what you counted.',
    introduction: 'Security analysts work with tabular and structured data. Start with timestamps, event types, accounts and outcomes. Learn to filter and group rows before writing automation. A query can give you a count, while the underlying rows and the time window give the count meaning.',
    exercise: 'Use the fictional events in the capstone. Count failed sign-ins for each account by hand or in a spreadsheet. In SQLite, try SELECT, WHERE, GROUP BY and COUNT on the same rows. If you know a little Python, read a local copy with csv.DictReader and compare your results.',
    completion: 'Record the filter and time zone, keep failed and successful events distinct, and confirm the same totals with a second method.',
    question: 'Does counting distinct accounts give the same result as counting failed events?',
    answer: 'Only when each qualifying account contributes exactly one failed event. Write down what each row represents before choosing a count.',
    resources: [],
    videos: [],
    references: [
      { title: 'SQLite SELECT reference', path: 'https://www.sqlite.org/lang_select.html', note: 'Look up filtering and grouped results.' },
      { title: 'Python CSV module', path: 'https://docs.python.org/3/library/csv.html', note: 'Read named columns with DictReader when you are ready to automate.' },
    ],
  },
  {
    id: 'soc-laboratuvari',
    outcome: "Explain how a normal endpoint event reaches a security dashboard.",
    completion: "Save one redacted event and a diagram of its route. If you did the paper version, mark where you would verify collection, forwarding, indexing and search.",
    question: "What would you check first if the dashboard showed no recent events?",
    answer: "Confirm the endpoint generated the expected event, then check agent status, the event source configuration and the dashboard time range.",
    title: 'Build a defensive lab',
    introduction: 'Gallipoli’s six-part SOC series brings together a firewall, Windows workstations and services, Active Directory and Wazuh. Read the topology first. If you have limited hardware, start by sketching where each component generates or consumes events.',
    exercise: 'Use an isolated virtual network and test accounts. Generate a normal sign-in on your test workstation, locate the event in Wazuh and record its timestamp, host and event type. If it is missing, check agent connectivity and compare the endpoint and dashboard time ranges.',
    resources: [
      read('soc-lab-1-pfsense', 'Part 1 · pfSense firewall', 'Set up the lab topology and network boundary.'),
      read('soc-lab-2-windows11', 'Part 2 · Windows 11', 'Prepare a workstation that will generate events.'),
      read('soc-lab-3-winserver', 'Part 3 · Windows Server', 'Prepare the server virtual machine.'),
      read('soc-lab-4-ad', 'Part 4 · Active Directory', 'Set up the directory and domain services.'),
      read('soc-lab-5-ubuntu-wazuh', 'Part 5 · Ubuntu and Wazuh', 'Prepare the system that collects and indexes logs.'),
      read('soc-lab-6-wazuh', 'Part 6 · Wazuh dashboard and agent', 'Connect an endpoint and verify its telemetry.'),
    ],
    videos: [],
    references: [
      { title: 'Getting started with Wazuh', path: 'https://documentation.wazuh.com/current/getting-started/index.html', note: 'Review the agent, server, indexer and dashboard before configuring a lab.' },
    ],
  },
  {
    id: 'application-security',
    outcome: "Describe how an application decides whether a signed-in user may act on a specific object.",
    completion: "Your matrix includes an owner, a different signed-in user and an administrator. It records both allowed and denied outcomes for the same object.",
    question: "Where should a rule that protects a private note be enforced?",
    answer: "On the server for every relevant request. Hiding a button in the browser can clarify the interface, while the server decides whether access is permitted.",
    title: 'Application security and identity',
    introduction: 'Authentication establishes identity. Authorization determines what that identity can do. Learn how sessions, cookies, APIs and access checks fit together before moving on to security reviews. Least privilege gives a user or workload only the permissions it needs. Review how access is granted, recorded and removed. OAuth delegates access, and OpenID Connect adds an identity layer on top of OAuth.',
    exercise: 'Draw a simple notes app with a user, an administrator and private notes. Make a permission matrix for reading, editing and deleting notes. Write expected allow and deny outcomes for each role and identify where the server should enforce them.',
    resources: [
      read('oauth-101', 'OAuth 101', 'Learn the roles and vocabulary behind delegated access.'),
      read('owasp-top10-makalesi-2025', 'OWASP Top 10 web application risks', 'Survey common risk categories once HTTP and access control are familiar.'),
      read('mobilsecurity-owasp10', 'Why mobile application security matters', 'Explore mobile-specific concerns such as secure storage and device permissions.'),
    ],
    videos: [
      watch('9vuoDtLfZc4', 'Security perspectives on modern web applications', 'Connect web development decisions with security outcomes.'),
      watch('j-k1jMEQ7ec', 'Web application security with Ömer Çıtak', 'Explore what to learn when moving into application security.'),
      watch('fB2jYYojp0I', 'What is Content Security Policy?', 'See how browsers enforce restrictions on the resources a page can load.'),
    ],
    references: [
      { title: 'OWASP Top 10', path: 'https://top10.owasp.org/', note: 'Use it to learn the main categories of web application risk.' },
      { title: 'OWASP Application Security Verification Standard', path: 'https://asvs.owasp.org/', note: 'Find concrete requirements to check during a design or code review.' },
    ],
  },
  {
    id: 'cloud-and-ai',
    outcome: "Identify who can access data or trigger actions across a cloud service, pipeline and AI feature.",
    completion: "Your diagram labels trust boundaries and identities. Each proposed control has a way to check that it is working.",
    question: "Should a document assistant retrieve every document and filter the answer afterward?",
    answer: "Check authorization before retrieving documents. This keeps unauthorized content out of the model context and allows the same access rule to be tested consistently.",
    title: 'Cloud, software supply chain and AI',
    introduction: 'Cloud security starts with shared responsibility and least-privilege identity policies. Software delivery adds trust in dependencies, build pipelines and deployment credentials. AI features add questions about which data, tools and actions a model can access.',
    exercise: 'Draw a small service with a storage bucket, a deployment pipeline and an optional AI assistant. For each component, name the identity that acts, the data it can access, one permission to restrict and one event to log.',
    resources: [
      read('bulut-bilisim-yapilandirma-hatalari', 'Cloud security and configuration mistakes', 'Connect shared responsibility to storage, permissions and visibility.'),
      read('devops', 'Introduction to DevOps', 'Follow the software delivery lifecycle before adding security checks.'),
      read('supply-chain-attacks', 'Software dependency supply-chain risks', 'Understand why dependency review and trusted updates matter.'),
      read('llm-nasil-calisir', 'How large language models work', 'Learn the vocabulary before reviewing an AI feature.'),
      read('rag-sistemlerinde-veri-guvenligi', 'Data security in retrieval-augmented generation', 'Think through who is allowed to retrieve which documents.'),
    ],
    videos: [
      watch('9jLm8q9l2MA', 'Cloud security foundations, risks and careers', 'Get an overview of cloud security work.'),
      watch('c8JO2iLiXpw', 'Cloud computing and virtualization', 'Review the infrastructure concepts behind cloud services.'),
      watch('z0o3oQUgIMw', 'When AI becomes the target', 'Explore security risks specific to machine learning systems.', 'en'),
    ],
    references: [
      { title: 'AWS IAM security best practices', path: 'https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html', note: 'Read about least privilege, temporary credentials and access review.' },
      { title: 'GitHub Actions security guidance', path: 'https://docs.github.com/en/actions/reference/security/secure-use', note: 'Review workflow permissions and dependency trust.' },
    ],
  },
  {
    id: 'careers',
    outcome: "Compare real work tasks across roles and use one finished exercise as evidence of a skill.",
    completion: "Your portfolio note has a clear audience, a reproducible method, a decision, remaining uncertainty and a concrete improvement.",
    question: "What makes a portfolio investigation useful to someone reviewing it?",
    answer: "A reader can follow the decision from observation to action, see what is uncertain, and reproduce the work with the same safe inputs.",
    title: 'Risk, governance and career paths',
    introduction: 'Security operations investigates events. Application and cloud security engineers help teams design and maintain controls. Governance, risk and compliance (GRC) teams clarify obligations, assign risk owners and gather evidence. NIST CSF 2.0 groups cybersecurity outcomes into Govern, Identify, Protect, Detect, Respond and Recover.',
    exercise: 'Pick a role and find three tasks it commonly involves. Turn one exercise from this guide into a portfolio note with the problem, your evidence, a decision and its limitations. For security assessments, agree on scope, permitted actions and reporting channels before testing.',
    resources: [
      read('teknik-mulakat-sorulari', 'Technical interview foundations', 'Review HTTP, APIs and system architecture before practicing explanations aloud.'),
    ],
    videos: [
      watch('7gK30jYU6Mk', 'Governance, risk and compliance', 'Learn how governance and compliance connect to technical security.'),
      watch('q02RHmr8HUo', 'Career development', 'Hear a practitioner’s advice on career decisions and growth.'),
      watch('SP_efMstEiU', 'Careers in cybersecurity', 'Explore early career questions with a Gallipoli guest.'),
    ],
    references: [
      { title: 'NIST Cybersecurity Framework 2.0', path: 'https://www.nist.gov/publications/nist-cybersecurity-framework-csf-20', note: 'Understand how organizations organize cybersecurity outcomes.' },
      { title: 'NIST NICE Framework Resource Center', path: 'https://www.nist.gov/itl/applied-cybersecurity/nice/nice-framework-resource-center', note: 'Compare work roles, tasks, knowledge and skills.' },
    ],
  },
];

export function beginnerSectionForArticle(slug: string | undefined) {
  return slug && beginnerGuideSections.find((section) =>
    section.resources.some(({ path }) => path === articlePath(slug)),
  )?.id;
}
