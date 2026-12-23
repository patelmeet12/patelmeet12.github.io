// Each brief describes a buying decision and the information needed for a useful reply.
export const briefs = {
  'ios-app-development': {
    title: 'Freelance iOS Developer in India | Swift & SwiftUI',
    heading: 'Freelance iOS developer',
    summary: 'Hire Meet Patel in Ahmedabad to build an iPhone app, add SwiftUI screens to a UIKit project or prepare an existing iOS app for TestFlight.',
    question: 'Can you add SwiftUI to our existing UIKit app?',
    answer: 'Yes. Start with one self-contained flow, such as onboarding. I review the minimum iOS version and how the screen shares state with the rest of the app, then agree on what to test in a beta build.',
    prompt: 'Share the oldest iOS version you support and the first screen you want to build or change.',
    action: 'Discuss my iOS app'
  },
  'flutter-app-development': {
    title: 'Freelance Flutter Developer for iOS & Android',
    heading: 'Freelance Flutter developer',
    summary: 'Build a Flutter app for iOS and Android with Meet Patel. Review platform integrations, plan the first release and test builds on both platforms.',
    question: 'Can we launch on both stores together?',
    answer: 'We can plan for one release window. I check camera, payment and notification requirements early, then share builds for both platforms. Each store reviews its own submission, so the exact release dates may differ.',
    prompt: 'Tell me which platforms you need at launch and which device features the app depends on.',
    action: 'Discuss my Flutter app'
  },
  'ai-app-development': {
    title: 'AI Integration for iOS & Flutter Apps',
    heading: 'AI integration for mobile apps',
    summary: 'Add document search, chat or on-device AI to a mobile app. Work with Meet Patel to test accuracy and privacy on a focused prototype.',
    question: 'How do we decide whether a prototype is ready?',
    answer: 'We agree on sample inputs, acceptable answers and situations where the app should ask for help. A review covers response time, cost per task and what happens when a model is unavailable.',
    prompt: 'Describe one task and the answer you would expect. Use a fictional example in place of customer data.',
    action: 'Discuss an AI feature',
    type: 'AI prototype or integration'
  },
  'startup-mvp-development': {
    title: 'Mobile App MVP Development for Startups',
    heading: 'Mobile app MVP development',
    summary: 'Plan and build a first mobile release with Meet Patel. Narrow the scope, compare iOS and Flutter and agree on a pilot your customers can try.',
    question: 'Can we start before the designs are ready?',
    answer: 'Yes. Sketch the first action a customer should complete. We can use that sketch to identify missing screens, decide what needs a backend and separate design work from implementation in the estimate.',
    prompt: 'Tell me who will test the first build, what they should accomplish and your target pilot date.',
    action: 'Plan my first release',
    type: 'Startup MVP'
  },
  'app-maintenance': {
    title: 'iOS & Flutter App Maintenance and Bug Fixes',
    heading: 'Mobile app maintenance',
    summary: 'Get help with iOS and Flutter crashes, slow screens and dependency upgrades. Start with a focused investigation and a plan for the next release.',
    question: 'Can you take over an app built by another team?',
    answer: 'Yes. The first milestone is a repeatable build and a way to reproduce the most important issue. If the project cannot build, I separate the setup work from the repair so you can decide what to fund first.',
    prompt: 'Include the app version, affected devices and steps that trigger the problem. Leave credentials out.',
    action: 'Discuss an app issue',
    type: 'Existing app improvement'
  },
  'backend-cloud-integration': {
    title: 'Mobile App API, Firebase & Supabase Integration',
    heading: 'Backend integration for mobile apps',
    summary: 'Connect iOS or Flutter apps to Firebase, Supabase or an existing API. Get help with sign-in, payments, push notifications and offline sync.',
    question: 'Can you work alongside our backend team?',
    answer: 'Yes. We can start with one request and a sample response. I map the loading, retry and expired-session states to the mobile interface and agree on who handles changes to the API.',
    prompt: 'Describe your backend and one flow you want connected. A public API reference is enough to start.',
    action: 'Discuss my integration'
  },
  'app-store-deployment': {
    title: 'App Store & Google Play Submission Support',
    heading: 'App Store and Google Play releases',
    summary: 'Get help preparing signed builds, running a TestFlight beta or responding to app review feedback. Release through your own developer accounts.',
    question: 'Can you help after a store rejection?',
    answer: 'Yes. I compare the review message with the submitted build and listing. The next step may be a clearer review note, a metadata change or a new build. The store makes the approval decision.',
    prompt: 'Mention the store, build stage and any review feedback. Remove private account details first.',
    action: 'Review my release'
  },
  'technical-consulting': {
    title: 'Mobile App Consulting & Architecture Review',
    heading: 'Mobile app consulting',
    summary: 'Get a mobile architecture review or a second opinion on a rewrite. Compare options with Meet Patel and leave with a prioritized plan for your team.',
    question: 'What will we have after the review?',
    answer: 'For a framework decision, the review sets out constraints, tradeoffs and a recommended next experiment. For an existing codebase, it identifies risks, the order to tackle them and what to verify after each change.',
    prompt: 'Share the decision you need to make, the options you are considering and the deadline.',
    action: 'Discuss a review',
    type: 'Technical consulting'
  }
};

export const readingPaths = {
  'mobile-app-development-cost': ['Need a quote for a first release?', 'startup-mvp-development', 'backend-cloud-integration'],
  'swiftui-vs-flutter': ['Compare the two development paths', 'ios-app-development', 'flutter-app-development'],
  'scalable-mobile-app-mvp': ['Planning a pilot?', 'startup-mvp-development', 'technical-consulting'],
  'ai-in-mobile-applications': ['Test an AI feature in your product', 'ai-app-development', 'backend-cloud-integration'],
  'hire-freelance-mobile-app-developer': ['Find the right developer for your app', 'ios-app-development', 'flutter-app-development', 'app-maintenance']
};
