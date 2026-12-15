import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const rulesSource = fs.readFileSync(new URL('./firestore.rules', import.meta.url), 'utf8');

test('security rules enforce default-deny catch-all and rules_version 2', () => {
  assert.match(rulesSource, /rules_version = '2';/);
  assert.match(rulesSource, /match \/\{document=\*\*\} \{\s*allow read, write: if false;\s*\}/);
});

test('security rules cover every collection from firebase-blueprint.json', () => {
  const expectedMatches = [
    'match /users/{userId}',
    'match /admins/{uid}',
    'match /tutors/{tutorId}',
    'match /tutorAvailability/{slotId}',
    'match /tutorApplications/{appId}',
    'match /mentors/{mentorId}',
    'match /mentorApplications/{appId}',
    'match /helpRequests/{requestId}',
    'match /tutoringBookings/{bookingId}',
    'match /mentorshipRequests/{reqId}',
    'match /learningResources/{resourceId}',
    'match /resourceBookmarks/{bookmarkId}',
    'match /examinations/{examId}',
    'match /questions/{questionId}',
    'match /examinationAttempts/{attemptId}',
    'match /communityPosts/{postId}',
    'match /comments/{commentId}',
    'match /communityReports/{reportId}',
    'match /messages/{messageId}',
    'match /notifications/{notifId}',
    'match /platformSettings/{settingId}',
    'match /contactMessages/{msgId}',
  ];
  for (const m of expectedMatches) {
    assert.ok(rulesSource.includes(m), `Missing match block: ${m}`);
  }
});

test('security rules reject unverified email spoofing, blanket list reads, and terminal state mutations', () => {
  assert.match(rulesSource, /request\.auth\.token\.email_verified == true/);
  assert.doesNotMatch(rulesSource, /allow list:\s*if\s*isSignedIn\(\)/);
  assert.match(rulesSource, /!\(existing\(\)\.status in \['Completed', 'Cancelled'\]\)/);
  assert.match(rulesSource, /isValidId\(/);
});
