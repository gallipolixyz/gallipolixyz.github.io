import { Link } from 'react-router-dom';
import { CommunityGuide } from './CommunityGuide';
import { communityDescription } from '../data/community';
import { Shield, Target, Brain, Heart } from 'lucide-react';

import { blogs } from '../data/blogs';
import { getPastEvents } from '../data/events';

export function About() {
  const pastEvents = getPastEvents();
  const stats = [
    { label: 'Published blog articles', value: blogs.length },
    { label: 'Past events listed', value: pastEvents.length },
    { label: 'Event recordings linked', value: pastEvents.filter((event) => event.youtubeUrl).length },
  ];

  return (
    <div className="min-h-screen bg-black text-custom-cyan py-20">
      <div className="container mx-auto px-4">
        {/* Introduction */}
        <section className="mb-20">
          <h1 className="text-4xl md:text-5xl font-bold mb-8 text-center">About Gallipoli</h1>
          <div className="max-w-3xl mx-auto text-lg font-mono">
            <Link to="/tr/" hrefLang="tr" lang="tr" className="underline">Türkçe</Link>
            <p className="my-6">{communityDescription.en}</p>
            <p className="mb-6">
              We are not a malicious hacker group. Rather than causing harm, our purpose is to empower individuals with the knowledge, vision, and tools they need to protect themselves in the complexity of the digital world. Everything we do is built on volunteer effort.
            </p>
            <p className="mb-6">
              Driven by the curiosity of hacker culture and an unconventional perspective, we focus on creating real solutions to real problems. Inspired by our name, our philosophy draws from the resilience and strategic spirit of the historical defense of Gallipoli.
            </p>
            <p className="mb-6">
              On this path, we push our own boundaries while sharing our experiences with anyone interested in this field. Our goal is to take a leading role in cybersecurity and bring this awareness to a wider audience.
            </p>
          </div>
        </section>


        <div className="mx-auto mb-20 max-w-3xl">
          <CommunityGuide language="en" />
        </div>

        {/* Video Gallery */}
        <section className="mb-20 bg-custom-cyan/5 rounded-xl p-8 backdrop-blur-sm">
          <h2 className="text-3xl md:text-4xl font-bold mb-12 text-center">
            What Experts Say About Gallipoli_
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
            {[
              "lz7nPJ_IEI0",
              "Z5pL7hcot9A",
              "j2o9rQrvgiM"
            ].map((id) => (
              <div
                key={id}
                className="relative w-full rounded-xl overflow-hidden border border-custom-cyan/30"
                style={{ paddingTop: "56.25%" }}
              >
                <iframe
                  className="absolute top-0 left-0 w-full h-full"
                  src={`https://www.youtube-nocookie.com/embed/${id}?playsinline=1&rel=0`}
                  title="Gallipoli Video"
                  loading="lazy"
                  allow="accelerometer; autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ))}
          </div>
        </section>

        {/* Our Story */}
        <section className="mb-20 bg-custom-cyan/5 rounded-xl p-8 backdrop-blur-sm">
          <h2 className="text-3xl md:text-4xl font-bold mb-8 text-center">Our Story_</h2>
          <div className="max-w-3xl mx-auto text-lg font-mono">
                        <p className="mb-6">
              The foundations of Gallipoli were laid with the belief that cybersecurity grows stronger when people learn and practice together. As a group of ethical hackers, we came together to create an environment where we could share knowledge, gain experience, and improve as a community.
            </p>
            <p className="mb-6">
              When choosing our name, we drew inspiration from Gallipoli, one of the greatest examples of solidarity in history. Like that defense, our journey relies not on individual acts of heroism, but on the strength of a united community acting with strategy and purpose.
            </p>
            <p className="mb-6">
              Today, we continue with the same dedication to protect digital freedoms and support the culture of ethical hacking. Our story is not merely about writing code or testing systems; it is about contributing to a safer, freer, and more accessible digital world for everyone.
            </p>
          </div>
        </section>

        <section className="mb-20 text-center">
          <h2 className="mb-4 text-3xl font-bold md:text-4xl">Our Impact</h2>
          <p className="mb-8 text-white">Counts reflect the articles and events listed on this site.</p>
          <dl className="mx-auto grid max-w-4xl gap-4 sm:grid-cols-3">
            {stats.map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse rounded-xl border border-custom-cyan/30 p-6">
                <dt className="mt-2 text-sm text-white">{stat.label}</dt>
                <dd className="text-4xl font-bold">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* What We Stand For */}
        <section className="mb-20">
          <h2 className="text-3xl md:text-4xl font-bold mb-12 text-center">What We Stand For_</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: Shield,
                title: "Ethical Hacking",
                description: "We use our skills for good. We aim to protect not only systems, but the people behind them."
              },
              {
                icon: Brain,
                title: "Open Knowledge",
                description: "Knowledge is everyone's right. We do not keep our experiences to ourselves; we share them, learn together, and grow together."
              },
              {
                icon: Target,
                title: "Real Impact",
                description: "We do not just stay in theory; we take action. By joining forces, we make a tangible difference in the field of cybersecurity."
              },
              {
                icon: Heart,
                title: "Community First",
                description: '"A hacker saved my life" is not just an empty phrase for us. It is the clearest proof of how technology and solidarity touch people\'s lives.'
              }
            ].map((principle, index) => (
              <div key={index} className="bg-custom-cyan/5 p-6 rounded-lg backdrop-blur-sm hover:bg-custom-cyan/10 transition-all duration-300 click-ripple interactive-hover">
                <principle.icon className="w-12 h-12 mb-4 text-custom-cyan" />
                <h3 className="text-xl font-bold mb-3">{principle.title}</h3>
                <p className="font-mono text-custom-cyan/80">{principle.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Our Mission */}
        <section className="mb-20 bg-custom-cyan/5 rounded-xl p-8 backdrop-blur-sm">
          <h2 className="text-3xl md:text-4xl font-bold mb-8 text-center">Our Mission_</h2>
          <div className="max-w-3xl mx-auto text-lg font-mono">
            <p className="mb-6">
              Our goal is to provide the knowledge, resources, and community support that individuals need to become strong and effective defenders. We understand that cybersecurity is not merely about technical skills. For us, the core objective is to turn continuous learning, ethical values, and contributing to society into a lasting mindset.
            </p>
            <p className="mb-6">
              Our motto, "A hacker saved my life," reflects our belief in the transformative power of ethical hacking. Ultimately, our technical skills achieve their true purpose only when they protect real people and real lives.
            </p>
          </div>
        </section>

      </div>
    </div>
  );
}

export function JoinUs() {
  return (
    <div className="bg-black text-custom-cyan pb-20 pt-10">
      <div className="container mx-auto px-4">
        <section className="text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-8">Join Us_</h2>
          <div className="max-w-3xl mx-auto text-lg font-mono text-center">
            <p className="mb-6">
              Gallipoli is run by volunteers who think this field is taught better in a community than alone. If that is how you see it too, come in.
            </p>
            <div className="flex justify-center">
              <a
                href="https://t.me/gallipolixyz"
                target="_blank"
                rel="noopener noreferrer"
                className="click-ripple interactive-hover px-6 py-3 bg-custom-cyan/10 border border-custom-cyan/50 rounded-lg font-mono text-custom-cyan hover:bg-custom-cyan/20 hover:border-white hover:text-white transition-all"
              >
                Join Our Community_
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
