import React from 'react';
import { motion } from 'framer-motion';
import { Clock, Zap, Users, Target, Shield, Code, Globe } from 'lucide-react';

export const ComingSoon: React.FC = () => {
  const features = [
    {
      icon: <Target className="w-8 h-8" />,
      title: "Advanced CTF Challenges",
      description: "Interactive capture-the-flag challenges with real-world scenarios"
    },
    {
      icon: <Shield className="w-8 h-8" />,
      title: "Security Labs",
      description: "Hands-on virtual environments for practical learning"
    },
    {
      icon: <Code className="w-8 h-8" />,
      title: "Code Repository",
      description: "Open-source security tools and scripts"
    },
    {
      icon: <Globe className="w-8 h-8" />,
      title: "Global Community",
      description: "Connect with security professionals worldwide"
    },
    {
      icon: <Users className="w-8 h-8" />,
      title: "Mentorship Program",
      description: "One-on-one guidance from industry experts"
    },
    {
      icon: <Zap className="w-8 h-8" />,
      title: "Live Workshops",
      description: "Real-time interactive security workshops"
    }
  ];

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col items-center justify-center relative overflow-hidden py-20">



      <div className="container mx-auto px-4 max-w-4xl relative z-10 text-center">
        {/* Main Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mb-16"
        >
          <div className="inline-flex items-center gap-3 mb-8">
            <Clock className="w-12 h-12 text-brand" />
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight font-mono">
              Coming Soon_
            </h1>
          </div>

          <p className="text-xl md:text-2xl font-mono text-ink mb-8 leading-relaxed">
            We're working hard to bring you something amazing
          </p>

          <div className="bg-panel border border-line rounded-2xl p-8 mb-12 backdrop-blur-sm">
            <h2 className="text-2xl font-bold text-ink mb-4 font-mono">
              🚀 Something Big is Coming
            </h2>
            <p className="text-muted font-mono text-lg leading-relaxed">
              Our team is currently developing exciting new features and content.
              This section will be available soon with cutting-edge cybersecurity tools,
              interactive challenges, and exclusive learning resources.
            </p>
          </div>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="mb-16"
        >
          <h3 className="text-2xl font-bold text-ink mb-8 font-mono">
            What's Coming Next_
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 + index * 0.1 }}
                className="bg-panel border border-line rounded-xl p-6 hover:border-control hover:bg-ink/5 transition-all duration-300 backdrop-blur-sm"
              >
                <div className="text-brand mb-4 flex justify-center">
                  {feature.icon}
                </div>
                <h4 className="text-lg font-bold text-ink mb-2 font-mono">
                  {feature.title}
                </h4>
                <p className="text-muted font-mono text-sm">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Progress Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="mb-16"
        >
          <div className="bg-panel border border-line rounded-2xl p-8 backdrop-blur-sm">
            <h3 className="text-xl font-bold text-ink mb-6 font-mono">
              Development Progress
            </h3>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-muted">Frontend Development</span>
                <span className="font-mono text-brand">75%</span>
              </div>
              <div className="w-full bg-brand/20 rounded-full h-2">
                <div className="bg-brand h-2 rounded-full" style={{ width: '75%' }}></div>
              </div>

              <div className="flex items-center justify-between">
                <span className="font-mono text-muted">Backend Integration</span>
                <span className="font-mono text-brand">60%</span>
              </div>
              <div className="w-full bg-brand/20 rounded-full h-2">
                <div className="bg-brand h-2 rounded-full" style={{ width: '60%' }}></div>
              </div>

              <div className="flex items-center justify-between">
                <span className="font-mono text-muted">Content Creation</span>
                <span className="font-mono text-brand">85%</span>
              </div>
              <div className="w-full bg-brand/20 rounded-full h-2">
                <div className="bg-brand h-2 rounded-full" style={{ width: '85%' }}></div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Call to Action */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
        >
          <div className="bg-panel border border-line rounded-2xl p-8 backdrop-blur-sm">
            <h3 className="text-2xl font-bold text-ink mb-4 font-mono">
              Stay Updated_
            </h3>
            <p className="text-muted font-mono mb-6">
              Join our community to get notified when this feature launches and receive exclusive early access.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="https://t.me/gallipolixyz"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-brand/20 border border-line rounded-lg text-brand hover:bg-brand/30 hover:border-control transition-all duration-300 font-mono"
              >
                <Users className="w-5 h-5" />
                Join Telegram Community
              </a>

              <a
                href="https://github.com/gallipolixyz"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-brand/10 border border-line rounded-lg text-brand hover:bg-ink/10 hover:border-control transition-all duration-300 font-mono"
              >
                <Code className="w-5 h-5" />
                Follow on GitHub
              </a>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Floating Elements */}
      <div className="absolute top-20 right-20 w-2 h-2 bg-brand/50 rounded-full animate-pulse"></div>
      <div className="absolute bottom-40 left-20 w-1 h-1 bg-brand/30 rounded-full animate-ping"></div>
      <div className="absolute top-1/2 left-10 w-1 h-1 bg-brand/40 rounded-full animate-pulse"></div>
      <div className="absolute bottom-20 right-40 w-2 h-2 bg-brand/60 rounded-full animate-ping"></div>
    </div>
  );
};

export default ComingSoon; 