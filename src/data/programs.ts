export const learningTracks = [
  {
    icon: 'Bug',
    title: "Bug Bounty Basics",
    description: "Master the art of bug hunting, from reconnaissance to responsible disclosure. Learn to think like both attacker and defender while contributing to real-world security.",
    topics: ["Recon techniques", "Vulnerability assessment", "Report writing", "Program interactions"]
  },
  {
    icon: 'Globe',
    title: "Web Application Security",
    description: "Deep dive into web security with hands-on OWASP Top 10 exploration. Build and break applications to understand both exploitation and defense mechanisms.",
    topics: ["OWASP methodology", "Common vulnerabilities", "Defense strategies", "Secure coding"]
  },
  {
    icon: 'ShieldAlert',
    title: "Threat Intelligence",
    description: "Develop your threat hunting instincts. Learn to gather, analyze, and act on security intelligence while understanding adversary tactics and techniques.",
    topics: ["Threat hunting", "IOC analysis", "APT tracking", "Intelligence sharing"]
  },
  {
    icon: 'Terminal',
    title: "Security Tools & Automation",
    description: "Craft your own security tools and automate your workflow. From Python scripts to full-featured applications, build your personal hacker toolkit.",
    topics: ["Script development", "Tool creation", "Workflow automation", "Custom exploits"]
  },
  {
    icon: 'Target',
    title: "CTF & Practical Labs",
    description: "Learn by doing in our capture-the-flag challenges and real-world labs. Build confidence and skills in a safe, supportive environment.",
    topics: ["Weekly challenges", "Team competitions", "Real-world scenarios", "Skill building"]
  }, {
    icon: 'Code',
    title: "Open Source Contribution",
    description: "Turn ideas into impactful tools. Collaborate, code, and contribute to open-source projects that empower the security world.",
    topics: ["Version control", "Open source tools", "Issue tracking", "Community collaboration"]
  },
  {
    icon: 'Brain',
    title: "AI Security",
    description: "Explore the intersection of artificial intelligence and cybersecurity. Understand how AI can be used for both offense and defense, and how to secure AI systems.",
    topics: ["Adversarial ML", "Model hardening", "Threat detection", "AI-driven security tools"]
  },
  {
    icon: 'ShieldCheckIcon',
    title: "Security Operations Center (SOC)",
    description: "Gain real-world insights into security operations. Learn how SOC teams detect, respond to, and mitigate threats using tools, frameworks, and processes.",
    topics: ["SIEM usage", "Log analysis", "Incident response", "Alert triage"]
  }
] as const;
