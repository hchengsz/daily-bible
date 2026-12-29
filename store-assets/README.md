# App Store submission materials

Use `listing.md` for English and Simplified Chinese listing text and review notes. The text describes the current app. Confirm the listing and review notes against the final build before submitting.

`web/privacy.html` and `web/support.html` are draft static pages. Host them at public HTTPS URLs and enter those URLs in App Store Connect. Confirm the contact address, hosting providers, data retention and privacy disclosures before publishing the policy.

`screenshot-drafts` contains layouts based on older project screenshots. They are design references and need fresh captures from the release build before submission. Capture the Today checklist, reading calendar, catechism calendar and vocabulary notebook on iPhone and iPad. The app currently supports iPad, so include the required 13-inch iPad screenshots. Check Apple's current screenshot specifications for accepted dimensions.

## Release checks

1. Confirm permission for commercial and public distribution of every bundled Bible translation, catechism translation and reading plan. Obtain any required attribution or licenses. A source download or repository license alone does not establish these rights.
2. Confirm the production translation endpoint is deployed and works with the release build. Check English to Chinese, Chinese to English and vocabulary translation on a device with a network connection.
3. Review privacy practices with the actual hosting configuration, Google Cloud Translation and optional Supabase cache. Complete App Privacy and the privacy policy accordingly.
4. Capture current screenshots, publish the support and privacy pages, and enter real reviewer contact details.
5. In App Store Connect choose the processed build, complete the age rating and export compliance questions, set price and availability, and submit for review. Use manual release if you want to choose the launch date.
