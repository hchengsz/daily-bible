# Privacy and content review

## App Privacy questionnaire

Confirm the production configuration before answering in App Store Connect. The app stores completion records and saved words on the device. New translation requests send passage or vocabulary text to the backend and Google Cloud Translation. The backend can store translation results in Supabase. Hosting providers may retain request logs. Check the actual retention settings and provider agreements, including device speech services, before determining which data types Apple considers collected and whether data is linked to a user or used for tracking.

The draft policy is in `web/privacy.html`. Confirm the contact address and revise the policy if the production services or retention practices differ. Apple requires a public privacy policy URL.

## Content rights

Confirm the exact English Bible edition and Chinese Bible edition bundled in the app, the reading plan source, and the source of the Chinese catechism PDFs. Obtain permission for the intended territories and distribution model where needed. Check required copyright notices and attribution. The presence of source files in the repository does not establish permission for App Store distribution.

## Review readiness

Use the release build to check the calendar, completion persistence, speech, vocabulary, and both translation directions. Confirm the production backend serves the current Google Translate route. Add a monitored reviewer contact and any permission documentation needed for the content. Review the age rating questionnaire against the actual passages and app features.
