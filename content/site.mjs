// Public configuration only. Never add credentials or private API keys here.
export const site = {
  name: 'Meet Patel',
  title: 'Senior iOS, Flutter & Mobile App Developer',
  url: 'https://meetpatel.cv',
  basePath: '', // e.g. '/portfolio' for a project site; leave empty for this user site.
  email: 'patelmeet0809@gmail.com',
  location: 'Ahmedabad, Gujarat, India',
  experience: '7+',
  bookingUrl: '',
  whatsappUrl: '',
  resumePath: '',
  form: { endpoint: 'https://formspree.io/f/mbgyzqlg', timeoutMs: 15000 }, // HTTPS JSON POST endpoint supporting CORS.
  analytics: { ga4: 'G-957J2NXEEY', gtm: '', clarity: '' },
  verification: { google: 'zQuhrc0GDr3YjDPvQVQ0WD6gMSSTRTzNZwhstID_EQo', bing: '' },
  social: {
    LinkedIn: 'https://www.linkedin.com/in/patelmeet12',
    GitHub: 'https://github.com/patelmeet12',
    Upwork: 'https://www.upwork.com/freelancers/~0167ccc74d85c427a1?mp_source=share',
    Medium: 'https://medium.com/@patelmeet12',
    X: 'https://x.com/patelmeet_12',
    Teams: 'https://teams.live.com/l/invite/FEAJntj2DbZhBCcKgQ'
  },
  // Use independently approved currency-specific numbers, never guessed exchange rates.
  pricing: { approved: false, currencies: {} }
};

export const stack = [
  ['Native iOS', ['Swift', 'SwiftUI', 'UIKit', 'Objective-C']],
  ['Cross-platform', ['Flutter', 'Dart', 'React Native', 'FlutterFlow']],
  ['Intelligence', ['CoreML', 'On-device AI', 'OpenAI integrations', 'Gemini integrations']],
  ['Cloud & delivery', ['Firebase', 'Supabase', 'REST & GraphQL', 'CI/CD']],
  ['Architecture', ['Clean Architecture', 'MVVM', 'BLoC', 'Riverpod']]
];

export const services = [
  { slug: 'ios-app-development', name: 'Native iOS development', icon: 'phone', short: 'An iPhone experience that feels right at home.',
    description: 'Native iPhone and iPad applications built around your product, with Swift, SwiftUI and UIKit.', tech: ['Swift', 'SwiftUI', 'UIKit', 'Objective-C'],
    problem: 'Your product needs platform-specific interaction, close integration with Apple frameworks, or a strong native foundation.',
    deliverables: ['Product and platform requirements review', 'Native interface implementation and application architecture', 'API integration, error handling and testing', 'TestFlight builds and App Store submission support'],
    approach: 'Start with the essential user journey, agree the architecture and release scope, then deliver reviewable builds. SwiftUI and UIKit can coexist when an existing application needs gradual modernization.',
    related: ['idlog', 'polstrat-cadre', 'stable-hub'] },
  { slug: 'flutter-app-development', name: 'Flutter app development', icon: 'layers', short: 'One thoughtful product. Two mobile platforms.',
    description: 'Cross-platform iOS and Android applications with Flutter and Dart, supported by a maintainable shared codebase.', tech: ['Flutter', 'Dart', 'BLoC', 'Riverpod'],
    problem: 'Your team wants to launch on iOS and Android without maintaining two entirely separate feature implementations.',
    deliverables: ['Shared Flutter application and navigation', 'State management and reusable interface components', 'Platform integrations where required', 'iOS and Android release preparation'],
    approach: 'Validate any platform-specific requirements first. Structure features around clear domain boundaries and keep native integration isolated so the application remains practical to extend.',
    related: ['neuro-physio-rx', 'tradeasia', 'fingertips-app'] },
  { slug: 'ai-app-development', name: 'AI app development', icon: 'spark', short: 'Useful intelligence, built into the experience.',
    description: 'Document workflows, conversational interfaces and on-device intelligence with clear boundaries for data, reliability and user control.', tech: ['CoreML', 'OpenAI integrations', 'Gemini integrations', 'Flutter'],
    problem: 'You have a specific user problem that could benefit from language models or local inference, and need to evaluate feasibility before committing to a full product.',
    deliverables: ['Use-case and data-boundary assessment', 'Focused proof of concept', 'Model integration and deterministic fallback planning', 'Human review, error states and evaluation criteria'],
    approach: 'Compare a conventional implementation, on-device processing and a hosted model against the same user task. Keep private provider credentials behind a secure backend. Prototype limitations stay explicit.',
    related: [] },
  { slug: 'startup-mvp-development', name: 'Startup MVP development', icon: 'launch', short: 'Find the essential. Build it well. Get it out.',
    description: 'Product planning, mobile architecture and a focused first release for founders who want to test a clear product hypothesis.', tech: ['SwiftUI', 'Flutter', 'Firebase', 'Supabase'],
    problem: 'Your idea has many possible features, but you need a coherent first release and a realistic development scope.',
    deliverables: ['Prioritized user journeys and acceptance criteria', 'Technical architecture and milestone plan', 'A focused, testable mobile application', 'Launch checklist and handover documentation'],
    approach: 'Define the one task the first release must do well. Separate launch requirements from later experiments, identify integration risks early and agree what evidence will inform the next iteration.', related: [] },
  { slug: 'app-maintenance', name: 'Maintenance & optimization', icon: 'tool', short: 'Keep your app reliable as your product grows.',
    description: 'Bug fixing, performance investigation, dependency upgrades and gradual modernization of existing mobile applications.', tech: ['Swift', 'Flutter', 'Profiling', 'Unit & UI testing'],
    problem: 'An existing application has reliability issues, aging dependencies, slow screens or a backlog that slows your team down.',
    deliverables: ['Reproducible issue triage and codebase assessment', 'Prioritized maintenance plan', 'Targeted fixes and regression checks', 'Release notes and maintainability recommendations'],
    approach: 'Reproduce and measure before changing code. Address the smallest useful scope first, protect existing behavior with relevant checks and document anything that requires broader architectural work.', related: [] },
  { slug: 'backend-cloud-integration', name: 'Backend & cloud integration', icon: 'cloud', short: 'Connect the pieces behind a great mobile app.',
    description: 'Authentication, APIs, payments, push notifications and cloud-backed mobile workflows.', tech: ['Firebase', 'Supabase', 'REST', 'GraphQL'],
    problem: 'Your mobile interface needs to exchange data reliably with existing services and handle offline, loading and authorization states.',
    deliverables: ['API contract and authentication flow review', 'Mobile data layer and cloud SDK integration', 'Payment or notification workflows as scoped', 'Failure-state handling and integration documentation'],
    approach: 'Agree API contracts and access boundaries before interface implementation. Keep secrets on trusted infrastructure and design the mobile experience for timeouts, retries and interrupted connections.', related: [] },
  { slug: 'app-store-deployment', name: 'App Store deployment', icon: 'check', short: 'From a tested build to a considered launch.',
    description: 'TestFlight, Apple App Store and Google Play release preparation and submission support.', tech: ['TestFlight', 'App Store Connect', 'Google Play', 'CI/CD'],
    problem: 'Your application is approaching release and needs a clear path through signing, testing, listing preparation and submission.',
    deliverables: ['Account-access and release-readiness checklist', 'Signed release builds and beta distribution', 'Store submission preparation', 'Review-response and rollout support as agreed'],
    approach: 'Work within your developer accounts and confirm ownership of signing materials. Prepare required assets and privacy declarations with you. Store review decisions and timing remain with the platform.', related: [] },
  { slug: 'technical-consulting', name: 'Technical consulting', icon: 'code', short: 'A clear technical direction before the next move.',
    description: 'Mobile architecture reviews, code review, technology selection and development planning for product teams and agencies.', tech: ['Architecture', 'Code review', 'Technical discovery', 'Delivery planning'],
    problem: 'You need an experienced mobile perspective on a technical decision, a codebase or the next phase of your product.',
    deliverables: ['Focused discovery session', 'Review of the agreed technical material', 'Written findings and tradeoffs', 'Prioritized next steps for your team'],
    approach: 'Frame the decision and constraints first. Review the available evidence and make the tradeoffs visible, including migration cost, team familiarity and long-term maintenance.', related: [] }
];

export const aiProjects = [
  { slug:'stadiumpilot-ai', name:'StadiumPilot AI', category:'Operations intelligence', icon:'stadium',
    problem:'Stadium teams need to coordinate changing crowd, transit and accessibility conditions.',
    solution:'A Flutter hackathon prototype exploring explainable recommendations across fan, volunteer, organizer and staff workflows.',
    tech:['Flutter', 'Dart', 'Riverpod', 'Rule-based decision engine'],
    features:['Role-specific dashboards', 'Scenario simulation', 'Accessible route planning'],
    note:'Prototype with simulated stadium data; no tournament affiliation or production deployment is claimed.',
    repo:'https://github.com/patelmeet12/StadiumPilot-AI-FIFA-2026-Operations-Assistant' },
  { slug:'legallens-ai', name:'LegalLens AI', category:'Document intelligence', icon:'document',
    problem:'Contracts can be difficult to compare and understand before signing.',
    solution:'A legal-document exploration prototype with plain-language explanations, clause comparison and document-grounded questions.',
    tech:['Flutter', 'Dart', 'Riverpod', 'Document processing'],
    features:['Contract comparison', 'Clause and obligation review', 'Before-you-sign checklist'],
    note:'An informational prototype; it does not replace qualified legal advice. Provider configuration and limits are documented in its repository.',
    repo:'https://github.com/patelmeet12/LegalLens-AI-Hackathon-Evaluation-Scorecard' },
  { slug:'clearair-ai', name:'ClearAir AI', category:'Environmental intelligence', icon:'wind',
    problem:'Air-quality measurements need context to become understandable everyday actions.',
    solution:'A Flutter Web project exploring location-aware air quality, family routines and an environmental assistant.',
    tech:['Flutter Web', 'Riverpod', 'Open-Meteo', 'Gemini connector'],
    features:['Air-quality dashboard', 'Daily routine planning', 'Local rule-based fallback'],
    note:'Project-authored repository documents the capabilities and configuration. No independent health or environmental impact results are claimed.',
    repo:'https://github.com/patelmeet12/ClearAir-AI' },
  { slug:'planora-ai', name:'Planora AI', category:'Planning intelligence', icon:'calendar',
    problem:'Event hosts need to understand how budget, vendors and deadlines affect one another.',
    solution:'An event-planning copilot exploring budget optimization, adaptive timelines and change-impact analysis.',
    tech:['Flutter Web', 'Dart', 'Riverpod', 'Optional server-side AI proxy'],
    features:['Budget and vendor planning', 'Adaptive task timelines', 'Change-impact exploration'],
    note:'Runs in deterministic Smart Demo Mode by default. Generative AI requires a separately configured backend proxy.',
    repo:'https://github.com/patelmeet12/PlanoraAI' }
];

// Populate only with permission to publish and a verifiable source.
export const testimonials = [];
export const process = [
  ['Discovery & consultation', 'Understand your users, business goal, constraints and the decision you need to make.'],
  ['Requirements & planning', 'Agree the scope, acceptance criteria, milestones and responsibilities.'],
  ['UI/UX & architecture', 'Map the key journeys and choose a structure the product can grow with.'],
  ['Application development', 'Build in reviewable increments with regular demos and clear progress updates.'],
  ['Testing & quality assurance', 'Check core journeys, device behavior, error states and release readiness.'],
  ['Deployment & launch', 'Prepare beta builds, store submissions and a practical launch checklist.'],
  ['Support & maintenance', 'Plan the handover, monitor issues and agree the next iteration or support scope.']
];
export const engagements = [
  ['Hourly development', 'For focused progress', 'Consulting, debugging, code review and short-term requirements.'],
  ['Dedicated monthly developer', 'For an ongoing roadmap', 'A consistent mobile development partner for your product team.'],
  ['Fixed-price project', 'For a defined scope', 'Agreed deliverables and milestones around clear requirements.'],
  ['Agency partnership', 'For your client projects', 'White-label mobile development and long-term technical collaboration.']
];
export const faqs = [
  ['Can we work together from another country?', 'Yes. I am based in Ahmedabad, India, and work remotely with international teams. We can agree an overlap window, communication tools and review cadence during discovery.'],
  ['Should I choose native iOS or Flutter?', 'It depends on your platforms, device integrations, team and product roadmap. Swift and SwiftUI suit Apple-focused products; Flutter can share much of the implementation across iOS and Android. A short discovery conversation can clarify the tradeoffs.'],
  ['How much will my mobile app cost?', 'A useful quote needs a defined scope, integrations, design readiness and delivery expectations. Use the scope builder to outline your needs, then request a custom estimate. No standard rates or invented prices are published here.'],
  ['Can you improve an existing app?', 'Yes. Maintenance can include issue triage, bug fixes, dependency upgrades, performance investigation and gradual modernization. The starting point is a review of your codebase and priorities.'],
  ['Can you integrate AI into my mobile app?', 'Yes, where it serves a specific user need. We can assess on-device processing or hosted-model integration, data boundaries, fallback behavior and evaluation criteria before committing to a production implementation.'],
  ['Do you work with software agencies?', 'Yes. Agency partnerships can cover white-label development, defined project milestones or ongoing mobile engineering. Responsibilities, access, communication and confidentiality should be agreed before work begins.'],
  ['Do you help with App Store and Google Play submission?', 'Yes. Release support can include beta distribution, build preparation and submission assistance within your developer accounts. Store approval and review timelines are controlled by the platforms.'],
  ['What happens after the first consultation?', 'We clarify your product goal and current state, identify open questions and agree a sensible next step. Timelines, deliverables and commercial terms are confirmed in a written scope before work starts.']
];
