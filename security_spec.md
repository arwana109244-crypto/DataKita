# Security Specification — DataKita Firestore RBAC

## 1. Data Invariants
1. Only verified authenticated users (`request.auth != null && request.auth.token.email_verified == true`) can write to their own user profile or progress records.
2. Users cannot self-assign `role: "admin"` during account registration or profile updates unless verified by `isAdmin()`.
3. Curriculum documents (`chapters`, `videos`) can only be created, updated, or deleted by `isAdmin()`.
4. Published curriculum documents (`isPublished == true`) are readable by learners; unpublished drafts are readable only by `isAdmin()`.
5. Student progress (`users/{userId}/progress/{chapterId}`) requires the parent `/users/{userId}` document to exist and is strictly isolated to the owner (`request.auth.uid == userId`).
6. YouTube video IDs must match `^[a-zA-Z0-9_\-]{11}$` to prevent arbitrary embed URL injection.

## 2. Dirty Dozen Attack Payloads (Expected: PERMISSION_DENIED)
1. Student tries to create `/users/{uid}` with `role: "admin"`.
2. Student tries to update own `/users/{uid}` to escalate `role` to `"admin"`.
3. Student tries to read `/users/{otherUid}` (PII email leak).
4. Student tries to list `/users` collection.
5. Student tries to create or update `/chapters/bab-1`.
6. Student tries to delete `/videos/vid-1`.
7. Admin tries to write a video with invalid `youtubeId: "javascript:alert(1)"`.
8. Unauthenticated user tries to list unpublished draft chapters (`isPublished == false`).
9. Student tries to create `/admins/{uid}` to grant themselves admin privileges.
10. Student tries to write `/users/{otherUid}/progress/bab-1`.
11. Client attempts shadow field injection (`extraField: true`) on `/users/{uid}/progress/bab-1`.
12. Client attempts timestamp forgery (`updatedAt` != `request.time`) on any write.
