import { getYearsOfExperience } from '@lib/experience';

const careerStartDate = new Date('2023-07-01');
const years = `${String(getYearsOfExperience(careerStartDate))}+`;

export interface ExperienceEntry {
  company: string;
  role: string;
  period: string;
  achievements: string[];
}

export interface SkillGroup {
  label: string;
  items: string[];
}

/**
 * The single source for /about and /cv. Every claim here was confirmed by the
 * owner; add nothing that the owner has not stated or that a public repo
 * cannot show.
 */
export const technicalProfile = {
  name: 'Daniel Kindl',
  role: 'Software Engineer',
  location: 'Czechia',
  experienceYears: years,
  coreStack: ['C#', '.NET', 'Avalonia UI'],
  now: 'Industrial test systems at SPS software',
  summary: `C# and .NET software engineer in Czechia with ${years} years of experience. I build browser interfaces for industrial test systems with Avalonia UI and WebAssembly.`,
  about: [
    'At SPS software, I’m responsible for the complete frontend, UI and UX for our next generation of industrial test software. Our systems test the windings in motors, generators and transformers.',
    'I started out maintaining the Delphi application. Today I use Avalonia UI and WebAssembly to run the new interface in a browser.',
    'Outside work, I build Android apps, .NET tools and workflows for AI coding agents.',
  ],
  intro: [
    `I have ${years} years of experience at SPS software. I’m responsible for the complete frontend, UI and UX for our next generation of industrial test software.`,
    'I build the browser interface in C# and .NET with Avalonia UI and WebAssembly. I also work on backend services, databases and infrastructure as needed.',
    'I care about clear architecture and code the next person can follow. I also care about finishing. A problem is only solved when the software ships.',
  ],
  employer: {
    name: 'SPS software s.r.o.',
    location: 'Chomutov',
    context:
      'SPS software is part of SPS electronic, a German maker of electrical test equipment since 1980. We build software to test windings in motors, generators and transformers. It handles test programmes, automated test runs, live waveform analysis, results databases and reports.',
  },
  experience: [
    {
      company: 'SPS software s.r.o.',
      role: 'Software Engineer',
      period: '2026 - Present',
      achievements: [
        'Design and build the UI for a new product separate from the existing Delphi application.',
        'Use ReactiveUI for MVVM, LiveCharts for charts, Serilog for logging and GNU gettext for localization.',
        'Set up the OneDev CI/CD pipeline and its quality checks for the new product.',
      ],
    },
    {
      company: 'SPS software s.r.o.',
      role: 'Junior Software Engineer',
      period: '2023 - 2026',
      achievements: [
        'Maintained and extended the test software in Delphi and .NET.',
        'Helped migrate the Delphi codebase from Delphi 7 to Delphi 12.',
        'Integrated a third-party power source into the test software, using its existing device communication layer.',
      ],
    },
  ] satisfies ExperienceEntry[],
  skills: [
    { label: 'Languages', items: ['C#', 'Delphi', 'SQL', 'HTML/CSS'] },
    {
      label: '.NET',
      items: [
        '.NET',
        'ASP.NET Core',
        'Avalonia UI',
        'WebAssembly',
        'MVVM',
        'ReactiveUI',
        'LiveCharts',
        'Serilog',
        'GNU gettext',
      ],
    },
    { label: 'Data', items: ['SQL Server', 'PostgreSQL', 'SQLite', 'REST APIs'] },
    {
      label: 'Quality & Delivery',
      items: ['xUnit', 'Stryker.NET', 'Git', 'GitHub Actions', 'OneDev'],
    },
    {
      label: 'AI Software Development',
      items: [
        'Agentic workflows',
        'Agent rules and skills',
        'Guardrails and verification gates',
        'Spec-driven tasks',
        'Vendor-neutral tooling',
      ],
    },
  ] satisfies SkillGroup[],
  /** Stacks that AI agents wrote under the owner's direction. Not core skills. */
  agentBuilt: [
    { stack: 'Kotlin and Jetpack Compose', where: 'Ocho', href: '/projects/ocho' },
    { stack: 'Astro, TypeScript and Tailwind CSS', where: 'this site' },
  ] as { stack: string; where: string; href?: string }[],
};
