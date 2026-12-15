# Foyinshola Future Builders — Security Rules Specification

## 1. Data Invariants
1. A user creating `/users/{userId}` can only create their own document (`userId == request.auth.uid`), with `role == 'student'` and `status == 'active'`. Users cannot self-assign `tutor`, `mentor`, or `admin`.
2. Private PII (`email`, `phone`) in `/users/{userId}`, `/tutorApplications`, `/mentorApplications`, and `/contactMessages` is readable only by the document owner or an administrator (`isAdmin()`).
3. Public directories (`/tutors`, `/mentors`) never contain email or phone fields and are listable only when `status == 'approved'` (unless `isAdmin()`).
4. Subcollections (`/examinations/{examId}/questions/{questionId}` and `/communityPosts/{postId}/comments/{commentId}`) enforce the Master Gate (`exists(...)` on the parent document).
5. Terminal state locking prevents modifications to `helpRequests` (`Completed`, `Cancelled`), `tutoringBookings` (`Completed`, `Cancelled`, `Declined`), and `mentorshipRequests` (`Completed`, `Declined`) unless performed by an administrator.
6. Every document write validates `request.time` for `createdAt`/`updatedAt`, strict allowed keys (`hasAll` + `hasOnly`), bounded string lengths, and bounded arrays.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Self-Admin Escalation**: Creating `/users/{uid}` with `role: "admin"` by a regular user -> DENIED.
2. **Profile Role Tampering**: Updating `/users/{uid}` to change `role` from `"student"` to `"admin"` -> DENIED.
3. **Cross-User PII Read**: Reading `/users/otherUid` as a non-admin signed-in user -> DENIED.
4. **Blanket User List Scraping**: Listing `/users` as a non-admin user -> DENIED.
5. **Unauthenticated Help Request**: Creating `/helpRequests/{id}` without auth -> DENIED.
6. **Impersonated Help Request**: Creating `/helpRequests/{id}` with `studentId: "victimUid"` -> DENIED.
7. **Shadow Field Injection**: Updating `/helpRequests/{id}` with an undeclared ghost field `isVerified: true` -> DENIED.
8. **Terminal State Mutation**: Student updating a `helpRequests` document whose status is already `"Completed"` -> DENIED.
9. **Client Timestamp Spoofing**: Creating `/helpRequests/{id}` with `createdAt` set to a past client timestamp instead of `request.time` -> DENIED.
10. **ID Poisoning**: Creating `/helpRequests/<1500-char-invalid-id>` -> DENIED by `isValidId()`.
11. **Unverified Email Admin Spoof**: Attempting admin write with `email == 'otunubiabraham@gmail.com'` and `email_verified == false` -> DENIED.
12. **Contact Message Scraping**: Listing `/contactMessages` as a regular signed-in student -> DENIED.
