// Illustrative design reviews, separate from claims about shipped features.
export const notes = {
  'ios-app-development': [
    'What happens after a notification tap?',
    'Take an appointment reminder. A signed-in customer should land on the right booking. If the session has expired, keep the booking reference through sign-in and check that the customer can still view it. If the booking was cancelled, show the current status and a route back to the calendar.',
    'For an iOS release, I would test that journey with the app closed, in the background and already showing another booking. A short recording of each path makes the behaviour easy to review before release.',
    '/blog/swiftui-vs-flutter/', 'Choosing SwiftUI or Flutter'
  ],
  'flutter-app-development': [
    'Which parts should the two apps share?',
    'Consider a field worker uploading photos against a job. The job list, validation rules and upload queue can share Dart code. The camera permission prompt and the return from device settings need separate checks on iPhone and Android.',
    'A useful acceptance test is to refuse camera access, add a written note, then enable the camera and return. The note should still be there, and a retry should attach the image to the original job only once.',
    '/work/tradeasia/', 'Explore Tradeasia on iOS and Android'
  ],
  'ai-app-development': [
    'How would you check an AI answer?',
    'For a document assistant, start with ten questions that have known answers, a few that the documents cannot answer and two that depend on a revised document. Record the expected source passage for each answer before trying a model.',
    'Review the answer and the cited passage side by side. A fluent answer supported by an outdated document counts as a failure. For a missing answer, the app should explain what information is missing and let the user inspect the original.',
    '/lab/legallens-ai/', 'Explore the LegalLens document prototype'
  ],
  'startup-mvp-development': [
    'What belongs in the first booking release?',
    'Suppose the first question is whether customers will book a home visit. Build the path from selecting a slot to receiving confirmation. A person can assign staff behind the scenes during the pilot. Automated scheduling can wait until you know which requests are hard to fulfil.',
    'Write down what the pilot must tell you. Track where people abandon booking, how often two people request the same slot and how many confirmed visits actually happen. Those answers can shape the next milestone.',
    '/blog/scalable-mobile-app-mvp/', 'Plan a mobile MVP'
  ],
  'app-maintenance': [
    'What makes a useful bug report?',
    'If a shopping basket disappears after an update, record the old and new app versions, device model, sign-in state and exact steps. An upgrade with items already saved can reveal a data migration problem that a clean installation never exercises.',
    'I would reproduce the issue using a test account, save a failing example and compare both upgrade and fresh-install paths after the fix. Keep customer names and payment details out of screenshots and logs.',
    '/services/app-store-deployment/', 'Plan the maintenance release'
  ],
  'backend-cloud-integration': [
    'Did the server receive that order?',
    'A timeout can happen after the server has saved an order. Give each checkout attempt a unique reference and keep it across retries. The server can use that reference to return the existing order when the phone reconnects.',
    'Test by interrupting the response after the order is created. Reopen the app and retry. The customer should see one order, and the support team should be able to locate it using the same reference.',
    '/work/tradeasia/', 'See a B2B mobile workflow'
  ],
  'app-store-deployment': [
    'Can a reviewer reach the main feature?',
    'For a members-only app, prepare a review account populated with sample records. Start with a clean installation and follow the written instructions without help from the development team. Check for dependencies on an office network, an employee phone or an expired invitation.',
    'Before submission, compare the build number, screenshots and review notes against the same release candidate. Assign someone to keep the demo account working throughout review and respond to questions.',
    '/services/ios-app-development/', 'Explore native iOS development'
  ],
  'technical-consulting': [
    'Should an existing app be rewritten?',
    'Choose one feature that takes too long to change. Trace the work from the screen through storage, networking and tests. If most delays come from an unstable API, replacing the interface framework may leave the bottleneck untouched.',
    'Compare a small repair with a replacement of that feature. For each option, list the migration steps, how to protect existing users and what evidence would justify expanding the work. This gives the team a decision it can revisit.',
    '/blog/hire-freelance-mobile-app-developer/', 'Questions to ask a mobile developer'
  ],
  'neuro-physio-rx': [
    'Design question: resuming a routine',
    'Imagine someone closes the app halfway through a routine. On return, which exercise should appear first? I would distinguish an exercise that was opened from one the user explicitly marked complete.',
    'A useful prototype test is to interrupt the routine twice and ask the user to explain the progress summary. The next action and the record of completed items should agree.',
    '/services/flutter-app-development/', 'Explore Flutter development'
  ],
  tradeasia: [
    'Design question: following a quote',
    'A buyer may request two quotes for the same product with different quantities. The product name alone is a poor way to distinguish them. I would show the quantity, request date and reference together on the list and detail views.',
    'One review exercise is to ask a buyer to locate the older quote and start a support conversation about it. Check whether the buyer can confirm which request the conversation concerns without switching screens.',
    '/services/backend-cloud-integration/', 'Explore mobile API integration'
  ],
  'polstrat-cadre': [
    'Design question: a change of assignment',
    'A volunteer could open a reminder after a coordinator has reassigned the task. The detail screen should make the current owner and due time clear before anyone marks it complete.',
    'I would test this with two devices. Change the assignment on one while the other is offline, then reconnect. Check that a stale update cannot silently replace the coordinator’s change.',
    '/services/ios-app-development/', 'Explore Swift app development'
  ],
  'stadiumpilot-ai': [
    'Scenario to try: a closed entrance',
    'Start with a simulated route to a seat. Close an entrance and compare the route shown to a fan with the information a volunteer needs to guide them.',
    'Check whether the explanation names the affected entrance and preserves accessibility requirements. If no suitable route is available, the interface should say so and offer a way to ask for help.',
    '/blog/ai-in-mobile-applications/', 'Design AI features for mobile apps'
  ],
  'legallens-ai': [
    'Scenario to try: one changed date',
    'Prepare two fictional documents with the same paragraph and a different renewal date. Ask which date changed and where it appears. Compare the response with both original passages.',
    'Next, remove the date from one copy. A useful explanation should identify the missing text and avoid guessing a replacement. Use fictional material for this exercise.',
    '/blog/ai-in-mobile-applications/', 'Read about AI feature design'
  ],
  'clearair-ai': [
    'Scenario to try: an old reading',
    'Compare a dashboard showing a recent observation with one showing the same value from yesterday. Can someone tell when the location was last updated before looking at the routine planner?',
    'Then consider a missing observation. I would check that the interface distinguishes a cached reading from a fresh one and makes clear which information came from local rules.',
    '/services/ai-app-development/', 'Plan an AI fallback'
  ],
  'planora-ai': [
    'Scenario to try: a larger guest list',
    'Take a fictional event for 40 people and increase attendance to 60 while keeping the budget fixed. Separate the venue hire from per-person catering and compare the revised totals.',
    'Check which tasks now need attention. A capacity limit may require a venue change even when catering fits the budget. The demo is a useful place to compare those constraints before involving a model.',
    '/services/ai-app-development/', 'Explore AI feature evaluation'
  ]
};
