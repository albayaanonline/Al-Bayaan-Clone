# Al-Bayaan College — Google Play release readiness

Last reviewed: 29 December 2026

## Live website prerequisites verified

- Privacy Policy: https://al-bayaan-clone.vercel.app/privacy-policy.html (HTTP 200)
- Terms of Service: https://al-bayaan-clone.vercel.app/terms-of-service.html (HTTP 200)
- Account/data deletion instructions: https://al-bayaan-clone.vercel.app/account-deletion.html (HTTP 200)
- PWA manifest: https://al-bayaan-clone.vercel.app/manifest.webmanifest (HTTP 200)
- Vercel Web Analytics script: https://al-bayaan-clone.vercel.app/_vercel/insights/script.js (HTTP 200)
- The shared site script contains footer links to the Privacy Policy, Terms, and Account Deletion page.
- The site is deployed from the GitHub main branch to Vercel.

## Draft Play Store listing

**App name:** Al-Bayaan College

**Short description (draft):** Learn online with structured courses, track your progress, and practise new skills.

**Full description (draft):**
Al-Bayaan College is an online learning platform designed to help learners access courses and continue studying at their own pace.

Features may include:
- Browse available courses and learning packages.
- Access courses and materials associated with your enrolment.
- Continue learning from your student account.
- Track learning progress and submit supported practice activities.
- Contact support when you need help with enrolment or access.

Course availability and features depend on your account and enrolment. An internet connection is required for online learning.

**Suggested category:** Education

**Privacy Policy URL:** https://al-bayaan-clone.vercel.app/privacy-policy.html

**Account deletion URL:** https://al-bayaan-clone.vercel.app/account-deletion.html

**Support link:** https://wa.me/252656042512

## Data Safety form — items to verify against the final Android build

The website/database structure indicates that the service may process:
- Personal information: email, username, full name and, where submitted, phone/contact details.
- User-generated content: learning responses, support messages and any voice/audio practice submissions.
- App activity: course enrolments, lesson progress, practice activity and related records.
- Financial/payment-related records: payment method/reference, amount and receipts or payment proof submitted for enrolment.
- Application/referral details: information submitted in teacher, affiliate or partnership forms.
- Website analytics/technical usage information where enabled.

These are preparation notes, not a completed Google Play Data Safety declaration. Before submission, verify every SDK and data flow in the actual Android package, including what is collected, transmitted, shared with service providers, retained, and deleted. Do not submit the form until it matches the release build.

## Required before a Google Play submission

1. Choose and confirm the permanent Android application ID/package name.
2. Create the Android Trusted Web Activity (TWA) package or another appropriate Android app package.
3. Generate and securely retain the upload/signing key; never commit a private keystore or passwords to this repository.
4. Build a signed Android App Bundle (.aab), test it on real Android devices, and confirm login, course access, navigation, external links, audio/practice flows, and account-deletion access.
5. Configure Digital Asset Links for the final package ID and signing certificate fingerprint if using TWA.
6. Prepare final store icon, feature graphic, phone screenshots, support contact email, app category, target-audience/content-rating answers, and release notes.
7. Complete Play Console developer account verification and the current testing requirements shown by Play Console for that account.
8. Complete the Data Safety form and confirm the Privacy Policy and account-deletion links remain publicly accessible.
9. Upload the .aab to Play Console, resolve pre-launch report/policy issues, and submit for review.

## Current status

The website policy pages and PWA/analytics endpoints are live and verified. **An Android .aab has not been built or tested, no package ID/signing key has been established in this repository, and no Play Console submission has been made.** These steps require the final Android packaging/signing setup and owner-controlled Play Console actions.
