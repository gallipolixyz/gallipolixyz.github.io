export const learningTracks = [
  {
    icon: 'Bug',
    accent: 'orange',
    title: "Bug Bounty Basics",
    description: "Master the art of bug hunting, from reconnaissance to responsible disclosure. Learn to think like both attacker and defender while contributing to real-world security.",
    section: 'application-security',
    outcome: "Recognize authorized program scope and understand what a clear responsible disclosure report contains.",
    topics: ["Recon techniques", "Vulnerability assessment", "Report writing", "Program interactions"]
  },
  {
    icon: 'Globe',
    accent: 'sky',
    title: "Web Application Security",
    description: "Deep dive into web security with hands-on OWASP Top 10 exploration. Build and break applications to understand both exploitation and defense mechanisms.",
    section: 'application-security',
    outcome: "Identify common web security risks and connect them with secure design and coding practices.",
    topics: ["OWASP methodology", "Common vulnerabilities", "Defense strategies", "Secure coding"]
  },
  {
    icon: 'ShieldAlert',
    accent: 'violet',
    title: "Threat Intelligence",
    description: "Develop your threat hunting instincts. Learn to gather, analyze, and act on security intelligence while understanding adversary tactics and techniques.",
    section: 'olay-inceleme',
    outcome: "Put an indicator of compromise in context and document what is known and what needs verification.",
    topics: ["Threat hunting", "IOC analysis", "APT tracking", "Intelligence sharing"]
  },
  {
    icon: 'Terminal',
    accent: 'emerald',
    title: "Security Tools & Automation",
    description: "Craft your own security tools and automate your workflow. From Python scripts to full-featured applications, build your personal hacker toolkit.",
    section: 'data-skills',
    outcome: "Use scripting and data skills to make a repeatable, documented security workflow.",
    topics: ["Script development", "Tool creation", "Workflow automation", "Defensive automation"]
  },
  {
    icon: 'Target',
    accent: 'red',
    title: "CTF & Practical Labs",
    description: "Build practical skills in capture-the-flag challenges and authorized training labs. Build confidence and skills in a safe, supportive environment.",
    section: 'soc-laboratuvari',
    outcome: "Choose an authorized practice lab, follow a learning objective and record what you learned.",
    topics: ["Practice challenges", "Team competitions", "Real-world scenarios", "Skill building"]
  }, {
    icon: 'Code',
    accent: 'amber',
    title: "Open Source Contribution",
    description: "Turn ideas into impactful tools. Collaborate, code, and contribute to open-source projects that empower the security world.",
    section: 'data-skills',
    outcome: "Use version control and issue tracking to prepare a small contribution for review.",
    topics: ["Version control", "Open source tools", "Issue tracking", "Community collaboration"]
  },
  {
    icon: 'Brain',
    accent: 'fuchsia',
    title: "AI Security",
    description: "Explore the intersection of artificial intelligence and cybersecurity. Understand how AI can be used for both offense and defense, and how to secure AI systems.",
    section: 'cloud-and-ai',
    outcome: "Describe common AI application risks and evaluate a basic safeguard.",
    topics: ["Adversarial ML", "Model hardening", "Threat detection", "AI-driven security tools"]
  },
  {
    icon: 'ShieldCheckIcon',
    accent: 'blue',
    title: "Security Operations Center (SOC)",
    description: "Gain real-world insights into security operations. Learn how SOC teams detect, respond to, and mitigate threats using tools, frameworks, and processes.",
    section: 'soc-laboratuvari',
    outcome: "Read security logs, prioritize an alert and document an initial response.",
    topics: ["SIEM usage", "Log analysis", "Incident response", "Alert triage"]
  }
] as const;
