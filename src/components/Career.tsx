import { ApplicationForm } from './ApplicationForm';
import { applicationEndpoint } from '../data/applicationConfig';
import { careerFormHelpText, careerFormUrl, careerInquiryLink } from '../data/career';
import { accentStyle, type Accent } from '../utils/accent';

export function Career() {
  return (
    <div className="min-h-screen bg-black text-custom-cyan py-20">
      <div className="container mx-auto px-4">

        {/* Introduction */}
        <section className="mb-20">
          <h1 className="text-4xl md:text-5xl font-bold mb-8 text-center">
            Gallipoli Career Matching Program_
          </h1>
          <div className="max-w-3xl mx-auto text-lg font-mono text-zinc-300">
            <p className="mb-6">
              As the Gallipoli Cybersecurity Community, we aim to bring together professionals
              seeking careers in cybersecurity with companies looking for the right talent.
            </p>
            <p className="mb-6">
              This page has been prepared as part of the Gallipoli Career Matching Program.
              The application here is <strong>not</strong> a community membership application;
              it is designed to better understand candidate profiles and match them with suitable
              job and collaboration opportunities.
            </p>
          </div>
        </section>

        {/* Purpose of the Program */}
        <section className="mb-20 bg-custom-cyan/5 rounded-xl p-8 backdrop-blur-sm">
          <h2 className="text-3xl md:text-4xl font-bold mb-8 text-center">
            Purpose of the Program_
          </h2>
          <div className="max-w-3xl mx-auto text-lg font-mono space-y-4 text-zinc-300">
            <p>
              • Supporting candidates who want to build a career in cybersecurity or change their career direction
            </p>
            <p>
              • Matching candidate profiles more accurately with the skills companies need
            </p>
            <p>
              • Making the job search and talent discovery process simpler, safer, and more transparent
            </p>
            <p className="pt-4">
              Gallipoli does not act as a recruitment company in this process; instead, it takes on
              a connecting and facilitating role.
            </p>
          </div>
        </section>

        {/* What We Expect */}
        <section className="mb-20">
          <h2 className="text-3xl md:text-4xl font-bold mb-12 text-center">
            What Do We Expect from Candidates?_
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                title: "Optional CV",
                accent: 'sky' as Accent,
                description: "An up-to-date CV can be shared optionally to better understand your background."
              },
              {
                title: "Short Application",
                accent: 'violet' as Accent,
                description: "Answers to a few guiding questions in the short application form."
              },
              {
                title: "Career Goals",
                accent: 'amber' as Accent,
                description: "Information about your interests, experience level, and career direction."
              },
              {
                title: "Right Fit",
                accent: 'emerald' as Accent,
                description: "Technical level alone is not decisive; the goal is the right level and expectations."
              }
            ].map((item, index) => (
              <div
                key={index}
                style={accentStyle(item.accent)}
                className="border border-accent/20 bg-accent/5 p-6 rounded-lg backdrop-blur-sm hover:bg-accent/10 hover:border-accent/50 transition-all duration-300 click-ripple interactive-hover"
              >
                <div className="absolute inset-x-0 top-0 h-0.5 bg-accent/70" />
                <h3 className="text-xl font-bold mb-3 text-accent">{item.title}</h3>
                <p className="font-mono text-zinc-300">{item.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How It Works */}
        <section className="mb-20 bg-custom-cyan/5 rounded-xl p-8 backdrop-blur-sm">
          <h2 className="text-3xl md:text-4xl font-bold mb-8 text-center">
            How Does the Process Work?_
          </h2>
          <div className="max-w-3xl mx-auto text-lg font-mono space-y-4 text-zinc-300">
            <p>• The application form on the Career page is filled out</p>
            <p>• Applications are reviewed by the Gallipoli team</p>
            <p>• Candidate profiles are evaluated based on current company needs</p>
            <p>• When a suitable match is found, the candidate is contacted</p>
            <p>• The hiring process continues directly with the relevant company</p>
            <p className="pt-4 text-zinc-400">
              Matching depends on company needs and suitability; placement is not guaranteed
              for every application.
            </p>
          </div>
        </section>

        {/* Application */}
<section className="text-center">
  <h2 className="text-3xl md:text-4xl font-bold mb-8">
    Application_
  </h2>

  <div className="max-w-3xl mx-auto text-lg font-mono text-zinc-300">
    <p className="mb-6">
      You can apply to the Gallipoli Career Matching Program by filling out the
      application form.
    </p>

    {applicationEndpoint ? <ApplicationForm endpoint={applicationEndpoint} type="career" /> : <div className="flex justify-center">
      <a
        href={careerFormUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="click-ripple interactive-hover px-8 py-4 bg-custom-cyan/10 border border-custom-cyan/50 rounded-lg font-mono text-custom-cyan hover:bg-custom-cyan/20 hover:border-white hover:text-white transition-all"
      >
        Apply via Google Form_
      </a>
    </div>}

    <p className="mt-4 text-sm text-zinc-400">
      {applicationEndpoint ? 'Need help applying?' : careerFormHelpText} <a href={careerInquiryLink} className="text-custom-cyan underline">Email the team</a>.
    </p>
  </div>
</section>
      </div>
    </div>
  );
}
