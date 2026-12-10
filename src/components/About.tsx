import { communityDescription, communityPurpose } from '../data/community';
import { blogs } from '../data/blogs';
import { getAllEvents } from '../data/events';
import { telegramUrl } from '../data/communityChannels';
import { youtubeViews, youtubeViewsLabel } from '../data/youtubeViews';
import { Shield, Target, Brain, Heart } from 'lucide-react';
import { accentStyle, type Accent } from '../utils/accent';

export function About() {
  const featuredStats: { label: string; value: string; accent: Accent }[] = [
    { label: 'Published articles', value: String(blogs.length), accent: 'cyan' },
    { label: 'YouTube views', value: youtubeViewsLabel, accent: 'fuchsia' },
  ];

  const reachStats = [
    { label: 'Events in the archive', value: String(getAllEvents().length) },
    { label: 'Events with recordings', value: String(getAllEvents().filter(({ youtubeUrl }) => youtubeUrl).length) },
  ];

  const productionStats = [
    { label: 'Turkish articles', value: String(blogs.filter(({ language }) => language !== 'en').length) },
    { label: 'English articles', value: String(blogs.filter(({ language }) => language === 'en').length) },
  ];

  return (
    <div className="min-h-screen bg-canvas text-ink pt-12 pb-20">
      <div className="container mx-auto px-4">
        {/* Introduction */}
        <section className="mb-20">
          <header className="page-masthead mb-8">
            <h1 className="text-4xl font-bold md:text-5xl">About Gallipoli</h1>
            <p className="mx-auto mt-4 max-w-2xl font-mono text-base leading-relaxed text-muted sm:text-lg">
              {communityDescription.en}
            </p>
            <a href={telegramUrl} className="brand-action mt-4 inline-flex rounded-lg px-4 py-2" data-track="join_click" data-placement="about">Join on Telegram</a>
          </header>
          <div className="max-w-3xl mx-auto text-lg font-mono text-zinc-300">
            <p className="mb-6">
              We share practical knowledge that helps people protect themselves and their systems. We practice on systems we own or have permission to test.
            </p>
            <p className="mb-6">
              Driven by the curiosity of hacker culture and an unconventional perspective, we focus on creating real solutions to real problems. Inspired by our name, our philosophy draws from the resilience and strategic spirit of the historical defense of Gallipoli.
            </p>
            <p className="mb-6">
              {communityPurpose.en.people}
            </p>
          </div>
        </section>


        {/* Video Gallery */}
        <section className="mb-20 bg-panel rounded-xl p-8 backdrop-blur-sm">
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
                className="relative w-full rounded-xl overflow-hidden border border-line"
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
        <section className="relative overflow-hidden mb-20 bg-panel rounded-xl p-8 backdrop-blur-sm">
          <h2 className="text-3xl md:text-4xl font-bold mb-8 text-center">Our Story_</h2>
          <div className="max-w-3xl mx-auto text-lg font-mono text-zinc-300">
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

        {/* Our Impact */}
        <section className="relative mb-20 overflow-hidden rounded-2xl">

          <div className="relative max-w-6xl mx-auto">
            <div className="mb-10 text-center">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Our Impact_</h2>
              <p className="font-mono text-sm md:text-base text-zinc-400">
                A quick overview of our community's growth, reach, and knowledge-sharing activity.
              </p>
            </div>

            <div className="relative overflow-hidden rounded-2xl border border-line bg-brand/[0.03] p-5 md:p-7 backdrop-blur-sm">
              <div className="absolute inset-x-0 top-0 h-px bg-brand/35" />
              <div className="relative z-10 mb-6">
                <h3 className="text-sm md:text-base uppercase tracking-widest font-mono text-ink mb-2">
                  Featured Impact Metrics
                </h3>
                <p className="font-mono text-sm text-zinc-400">
                  Article count from the blog and cumulative YouTube views as of {youtubeViews.updatedAt.slice(0, 10)}.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
                {featuredStats.map((stat, index) => (
                  <div
                    key={index}
                    style={accentStyle(stat.accent)}
                    className="relative overflow-hidden rounded-2xl border border-line bg-panel p-8 md:p-10 text-center backdrop-blur-sm flex flex-col items-center justify-center transition-all duration-300 hover:scale-[1.02] hover:border-control hover:bg-accent/10"
                  >
                    <span className="text-5xl md:text-6xl font-bold text-accent mb-3">
                      {stat.value}
                    </span>
                    <span className="text-accent text-xs md:text-sm uppercase tracking-widest font-mono text-center">
                      {stat.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 md:mt-10 grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
              <div style={accentStyle('violet')} className="relative overflow-hidden rounded-2xl border border-line bg-panel p-5 md:p-7 backdrop-blur-sm">
                <div className="absolute inset-x-0 top-0 h-px bg-panel" />
                <div className="relative z-10 mb-6 rounded-xl border border-line bg-black/20 px-4 py-3">
                  <h3 className="text-sm md:text-base uppercase tracking-widest font-mono text-accent mb-2">
                    Reach & Activity
                  </h3>
                  <p className="font-mono text-sm text-zinc-400">
                    Events listed in the archive and sessions with a published recording.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3 gap-4">
                  {reachStats.map((stat, index) => (
                    <div
                      key={index}
                      className="relative overflow-hidden rounded-xl border border-line bg-panel p-6 md:p-7 text-center backdrop-blur-sm flex flex-col items-center justify-center transition-all duration-300 hover:scale-[1.02] hover:border-control hover:bg-accent/10"
                    >
                      <span className="text-3xl md:text-4xl font-bold text-accent mb-2">
                        {stat.value}
                      </span>
                      <span className="text-accent text-xs md:text-sm uppercase tracking-widest font-mono text-center">
                        {stat.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div style={accentStyle('amber')} className="relative overflow-hidden rounded-2xl border border-line bg-panel p-5 md:p-7 backdrop-blur-sm">
                <div className="absolute inset-x-0 top-0 h-px bg-panel" />
                <div className="relative z-10 mb-6 rounded-xl border border-line bg-black/20 px-4 py-3">
                  <h3 className="text-sm md:text-base uppercase tracking-widest font-mono text-accent mb-2">
                    Content & Knowledge
                  </h3>
                  <p className="font-mono text-sm text-zinc-400">
                    Articles in the Gallipoli blog by publication language.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3 gap-4">
                  {productionStats.map((stat, index) => (
                    <div
                      key={index}
                      className="relative overflow-hidden rounded-xl border border-line bg-panel p-6 md:p-7 text-center backdrop-blur-sm flex flex-col items-center justify-center transition-all duration-300 hover:scale-[1.02] hover:border-control hover:bg-accent/10"
                    >
                      <span className="text-3xl md:text-4xl font-bold text-accent mb-2">
                        {stat.value}
                      </span>
                      <span className="text-accent text-xs md:text-sm uppercase tracking-widest font-mono text-center">
                        {stat.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* What We Stand For */}
        <section className="mb-20">
          <h2 className="text-3xl md:text-4xl font-bold mb-12 text-center">What We Stand For_</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: Shield,
                accent: 'emerald' as Accent,
                title: "Ethical Hacking",
                description: "We use our skills for good. We aim to protect not only systems, but the people behind them."
              },
              {
                icon: Brain,
                accent: 'amber' as Accent,
                title: "Open Knowledge",
                description: "Knowledge is everyone's right. We do not keep our experiences to ourselves; we share them, learn together, and grow together."
              },
              {
                icon: Target,
                accent: 'rose' as Accent,
                title: "Real Impact",
                description: "We do not just stay in theory; we take action. By joining forces, we make a tangible difference in the field of cybersecurity."
              },
              {
                icon: Heart,
                accent: 'fuchsia' as Accent,
                title: "Community First",
                description: '"A hacker saved my life" is not just an empty phrase for us. It is the clearest proof of how technology and solidarity touch people\'s lives.'
              }
            ].map((principle, index) => (
              <div
                key={index}
                style={accentStyle(principle.accent)}
                className="border border-line bg-panel p-6 rounded-lg backdrop-blur-sm hover:bg-accent/10 hover:border-control transition-all duration-300 click-ripple interactive-hover"
              >
                <div className="absolute inset-x-0 top-0 h-0.5 bg-panel" />
                <div className="mb-4 inline-flex rounded-xl border border-line bg-panel p-3">
                  <principle.icon className="w-8 h-8 text-accent" />
                </div>
                <h3 className="text-xl font-bold mb-3 text-ink">{principle.title}</h3>
                <p className="font-mono text-zinc-300">{principle.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Our Mission */}
        <section className="relative overflow-hidden mb-20 bg-panel rounded-xl p-8 backdrop-blur-sm">
          <h2 className="text-3xl md:text-4xl font-bold mb-8 text-center">{communityPurpose.en.heading}</h2>
          <div className="max-w-3xl mx-auto text-lg font-mono text-zinc-300">
            <p className="mb-6">
              {communityPurpose.en.mission}
            </p>
            <h3 className="mb-2 text-xl font-semibold">{communityPurpose.en.visionHeading}</h3>
            <p className="mb-6">{communityPurpose.en.vision}</p>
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
    <div className="bg-canvas text-ink pb-20 pt-10">
      <div className="container mx-auto px-4">
        <section className="text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-8">Join Us_</h2>
          <div className="max-w-3xl mx-auto text-lg font-mono text-center text-zinc-300">
            <p className="mb-6">
              Gallipoli is run by volunteers who think this field is taught better in a community than alone. If that is how you see it too, come in.
            </p>
            <div className="flex justify-center">
              <a
                href="https://t.me/gallipolixyz"
                target="_blank"
                rel="noopener noreferrer"
                className="click-ripple interactive-hover px-6 py-3 bg-brand/10 border border-line rounded-lg font-mono text-brand hover:bg-ink/10 hover:border-white hover:text-ink transition-all"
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
