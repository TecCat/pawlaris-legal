---
layout: default
title: Pawlaris Privacy Policy
permalink: /privacy/
alt_en: /privacy/
alt_zh: /zh/privacy/
---

[繁體中文](../zh/privacy/)

# Pawlaris Privacy Policy

**Effective date: 2026-12-28**

*Updated 2026-12-28: added anonymous in-app feedback (feature requests and the exit survey, 1.13), updated website allergen check (1.12), and added statistics for product searches with no result (1.14).*

*Updated 2026-12-10: added the Android waitlist (1.11) and the allergen check (1.12) on our website.*

Pawlaris ("the App") is developed and operated by Sentira Labs ("we", "us"), which is the data controller responsible for your data. Our contact details are in section 8. This policy explains what data we process when you use the App, or use the allergen check or join the Android waitlist on our website, why, on what legal basis, who helps us process it, and how you can control it.

## Summary

- **No account required.** The App does not collect your name, email, phone number or location. We collect an email address only if you choose to join our Android waitlist on our website (see 1.11).
- **No advertising or analytics trackers.** We do not track you across apps or websites.
- **Label photos are used only for that scan and are not stored.**
- **Your pet profiles and scan history stay on your device** and are not synced to the cloud.
- To count free analyses, keep the service available (daily scan limit) and run PawPoints, our server stores **an App Store–issued identifier for the App** together with usage counts and points. It contains no name or email. Under laws such as the EU GDPR it still counts as personal data, and we treat it that way.
- **Subscriptions are handled by Apple.** We never receive your payment information.
- **In-app feedback is anonymous.** Feature requests and exit-survey answers are sent without any identifier, emails, phone numbers and links are removed from your text first, and feedback is kept for 12 months (see 1.13).

## 1. Data we process

### 1.1 Label photos

When you take or pick a photo of a pet food label, the App sends it to our server for text recognition (OCR) and turns the recognised text into nutrition and ingredient data.

- Photos are processed for that request only. **We do not store photos** on our servers or in cloud storage. Our service providers process them only to return the result (see section 3).
- Please photograph only the packaging. If a photo accidentally includes faces, documents or other personal information, that content is read during recognition but is not stored.
- The App reads only the photo you choose; it does not browse your photo library.

### 1.2 Pet information

To calculate a fit score and write feeding suggestions, the following is sent to our server with each analysis:

- Species (dog/cat), age, weight, life stage
- Allergens you selected
- Health conditions you selected (optional)

This is used for that analysis, the suggestion text and health-related ingredient notes. The server keeps only **species and life stage**, together with the scores, in an **anonymous scan record with no user identifier** (see 1.3). Age, weight, allergens and health conditions **are not stored**. Your pet's name stays on your device and is never sent to our server.

### 1.3 Anonymous scan records and product data

To improve scoring and build our product database, the server stores:

- **Product data**: brand, product name, ingredients and nutrition values read from the label. This is information about the product, not about you.
- **Anonymous scan records**: the product, pet species and life stage, scores, an optional price you entered, and a timestamp. These records **contain no account, device identifier or anything that identifies you**. They are stored separately from the records in 1.5 and 1.6, and we do not link them.

### 1.4 Information the App reads from your device

The App reads the following from your iPhone and sends it to our server, only for the purposes listed:

| Information | When | Used for |
|---|---|---|
| The photo you take or choose | When you scan a label | Text recognition (1.1) |
| Apple-signed app download record (AppTransaction), which contains the app identifier | Attached to the App's requests to our server | Free-analysis count and daily scan limit (1.5); PawPoints (1.6) |
| Apple-signed subscription transactions (only if you subscribe) | Attached to the App's requests; and when you redeem PawPoints | Confirming Pro status (1.7); checking eligibility when you redeem PawPoints (1.6) |

The App does not read your advertising identifier, hardware identifiers, contacts, location or other apps' data. None of the information above is used for advertising or cross-app tracking. When you send in-app feedback (1.13), the App does not attach the app download record or any subscription transactions.

### 1.5 Free analyses and daily scan limit

Each Apple ID gets 5 free full analyses and up to 20 photo scans per day. After verifying Apple's signature on the app download record, our server reads the **app identifier (appTransactionId)** from it and stores:

- **The number of free analyses used**: only the identifier and a count, with no timestamps and no record of which products were scanned.
- **Photo scan counts for today and yesterday**: every photo scan runs text recognition and AI processing on our servers. To keep the service available for everyone, and to stop automated or excessive use from overloading it, each Apple ID can make up to 20 photo scans per day. Only today's and yesterday's counts are kept. Older counts are deleted automatically, so no daily history builds up.
- **Scan tokens**: issued when a photo scan succeeds and deleted once the analysis completes. Unused tokens are cleared automatically after they expire, and their creation time is recorded only to the hour.

Apple generates this identifier for the App and your Apple ID. It is not your Apple ID itself, it contains no name, email or payment information, and we cannot tell from it who you are. Because it lets us recognise the same Apple ID across requests, it counts as personal data under the EU GDPR and similar laws, and we handle it accordingly. It is never used for advertising or cross-app tracking. Because it stays the same for your Apple ID, deleting and reinstalling the App or switching phones does not reset your free analyses.

### 1.6 PawPoints

PawPoints is the App's points programme. You earn points for photo scans and can redeem them for a Pawlaris Pro offer code. Points can never be bought. To make sure points are awarded correctly and limits are respected, our server stores the following under the identifier in 1.5:

- **Points balance**, and whether the welcome or first-scan bonus has been awarded.
- **A code for each product you earned points for with the camera**, so that each product earns points only once. The code is a hash of the normalised brand and product name, and the product name itself is not stored with your identifier. However, product names are in our product database, so the code could be matched back to a product. We therefore treat it as personal data and use it only to award points once per product.
- **Time and amount of each award**, kept for 8 days (for the weekly limit), and **monthly point totals**, kept for the current month and the two months before it (for the monthly limit).
- **Short-lived points tokens**, issued when a camera scan succeeds. They are deleted once used, or within about two hours if unused, and their creation time is recorded only to the hour.
- **Redemptions**: the App Store offer code issued to you and when it was issued, kept to apply the once-every-12-months limit.

When you redeem, the App sends your Apple-signed subscription transactions so that our server can confirm you have a paid subscription and work out which plan's offer code to issue. These transactions are verified for that request and **not stored**. The App also keeps a copy of your points on your device.

### 1.7 Subscriptions

Pawlaris Pro purchases, payments, renewals and refunds are handled entirely by Apple. **We never receive your payment information, name or email.**

If you subscribe, the App sends Apple-signed subscription transaction information with its requests so our server can confirm the subscription is active and skip the free-analysis count. The server verifies it for that request only and **does not store it**. Your subscription status is determined by Apple StoreKit on your device.

### 1.8 Data stored on your device

Pet profiles (including names), scan history, a copy of your PawPoints, a cached subscription status and app settings are stored on your device (Apple SwiftData / UserDefaults). We cannot access them. Deleting the App deletes this data (except download and purchase records kept by Apple).

### 1.9 Server logs

Like most online services, our cloud host automatically records technical logs when it receives a request, which may include IP address, time and error details. We use them for operations, debugging and abuse prevention. They are deleted automatically under our cloud provider's default retention, and we do not use them to identify or track individuals.

### 1.10 Data we do not collect

- Accounts, names, phone numbers; email addresses (except if you join the Android waitlist, see 1.11)
- Payment information (handled by Apple)
- Precise or coarse location
- Advertising identifier (IDFA); the App does not ask for tracking permission
- Usage analytics or crash reports (the App uses no analytics or crash-reporting SDK)

In-app feedback (1.13) has email addresses and phone numbers removed before it is saved. If you write your name or other details into your feedback yourself, that text is saved with it.

### 1.11 Android waitlist (website)

If you use our website and choose to join the Android waitlist, we collect:

- your email address (required);
- which phone you use (Android, iPhone or both);
- optional survey answers: the kind of pet you have, whether the allergen check helped, and which features you want most.

We use this information only to email you once when Pawlaris is available on Android, and to understand which features Android users need. We do not send advertising, we do not sell or share your email, and we do not link it to the App identifier described in 1.3–1.6.

The form is hosted by Tally, which stores responses under its own privacy and data-protection terms (see section 3). The notification email is sent directly from pawlaris@sentiralabs.app. Joining the waitlist is optional and has no effect on using the website's allergen check.

### 1.12 Allergen check (website)

Our website (pawlaris.sentiralabs.app/check/) lets you check a pet food for allergens without the App. No account is needed.

- **What is sent.** When you search, your search text is sent to our server to find matching products. When you pick a product, the pet type (cat or dog), that product's ingredient list and the allergens you selected are sent to our server, which checks them with fixed rules and sends back the result.
- **What is kept.** We do not store your allergen checks or link them to you. If a search finds no product, we keep the de-identified search text as described in 1.14. Search text is part of the request address, so it may also appear in the automatic technical logs described in 1.9.
- **Your choices stay in your browser.** The pet type and allergens you pick are saved only in your browser's local storage, so you don't have to pick them again. You can remove them by clearing this site's data in your browser.
- **No trackers.** The website uses no analytics, advertising or tracking tools.

### 1.13 In-app feedback (feature requests and the exit survey)

You can choose to send a feature request or fill in an exit survey from the App's Settings, or from the menu that appears when you long-press the App icon. We receive your feedback only after you tick the consent box and tap Send. If you tap Cancel or Skip, nothing is sent.

- **What is sent.** The type of feedback (feature request or exit survey), the text you write (required for a feature request, optional in the exit survey), your exit-survey answers (whether you plan to keep the App after seeing what it has done for you, and any reasons you tick), and where you sent it from (Settings or the long-press menu). Three coarse details are attached: App version, App language and the major iOS version.
- **Your usage is sent only as a range.** The exit survey shows how many products the App has checked for you on your device, how many contained allergens and how many caution ingredients were found. These numbers are calculated on your device and shown only to you. Our server receives only a range: 0, 1–4, 5–19 or 20 or more.
- **No identifiers.** Feedback is sent without the app download record (1.4), subscription information, device identifiers or email, and it is never linked to any record described in 1.3, 1.5 or 1.6. The date is kept only to the day, with no exact time. As with any request, our server logs (1.9) may record an IP address, but it is not stored with your feedback.
- **Contact details are removed automatically.** Before saving, our server replaces email addresses, phone numbers, links, social media handles and long strings of digits in your text with placeholders. The original text is never stored or written to our server logs. This automatic removal cannot recognise names or addresses, so please don't include personal details in your feedback.
- **Retention and deletion.** Feedback is kept for 12 months and then deleted (section 4). Because we cannot tell who sent it, we cannot withdraw or delete an individual piece of feedback on request after it is sent (section 5).
- We use feedback only to understand which features people want and why they leave, and to improve the App. We do not reply to it, and we never use it to identify or contact you.

### 1.14 Product searches with no result (App and website)

When a search finds nothing, we keep the search text, the date (day only), whether it came from the App or the website, and a count, to decide which products to add first. This record contains no account, download identifier, device information or IP address. We automatically try to detect and discard searches that appear to contain an email address, phone number, link, social media handle or long string of digits. This cannot catch every case and cannot recognise names, so please do not enter personal details in a search.

## 2. How we use data and our legal bases

If you are in the European Economic Area or the United Kingdom, we rely on the following legal bases under the GDPR:

| Purpose | Data | Legal basis |
|---|---|---|
| Recognising label text; calculating scores; writing suggestions and health-related ingredient notes | Label photo, pet information | Performance of a contract (Art. 6(1)(b)): providing the analysis you ask for |
| Counting free analyses and confirming Pro status | App identifier, free-analysis count, subscription transactions | Performance of a contract (Art. 6(1)(b)) |
| Daily photo scan limit | App identifier, today's and yesterday's scan counts | Legitimate interests (Art. 6(1)(f)): keeping the service available for all users and preventing overload and abuse |
| PawPoints (awarding and redeeming points) | App identifier, PawPoints records (1.6), subscription transactions when you redeem | Performance of a contract (Art. 6(1)(b)): providing the points programme |
| Maintaining the product and ingredient database and improving scoring | Product data, anonymous scan records | Legitimate interests (Art. 6(1)(f)): improving accuracy. These records do not identify you |
| Website allergen check (1.12) | Search text, pet type, product ingredient list, selected allergens | Legitimate interests (Art. 6(1)(f)): providing the check you ask for, without an account |
| Operating the server, fixing errors and preventing abuse | Server logs, including IP address | Legitimate interests (Art. 6(1)(f)): security and reliability of the service |
| Sending the Android launch notification; understanding Android users' needs | Email, phone type, optional survey answers (1.11) | Consent (Art. 6(1)(a)), given with the checkbox on the waitlist form; you can withdraw it at any time |
| In-app feedback: understanding which features people want and why they leave, and improving the App | Feedback type, optional text (with emails, phone numbers and links removed), exit-survey answers, usage range, entry point, App version, language, major iOS version, date (1.13) | Consent (Art. 6(1)(a)), given with the consent box before sending; you can always choose not to send |
| Product searches with no result (1.14) | De-identified search text, date (day only), App or website, count | Legitimate interests (Art. 6(1)(f)): improving product coverage |

We **do not sell** your data and **do not use it for advertising**. We do not make decisions about you based solely on automated processing that have legal or similarly significant effects. The scores describe pet food, not you.

## 3. Service providers

The following providers process data on our behalf, only on our instructions and under their own privacy and data-protection terms:

| Provider | Purpose | Data processed |
|---|---|---|
| Google Cloud (Cloud Run, Cloud Vision) | Hosting our server; photo text recognition | Photos, request content, server logs |
| Anthropic (Claude API) | Structuring recognised text; reading the photo directly when OCR fails; writing suggestions | Photos or recognised text, pet information (including health conditions) |
| Supabase | Database | Product data, anonymous scan records, app identifiers and usage counts, PawPoints records, in-app feedback (1.13), product searches with no result (1.14) |
| Tally | Hosting the Android waitlist form and storing responses | Email, waitlist answers (1.11) |

Our server runs in Google Cloud's Taiwan region. These providers' servers may be located outside your country or region (for example in the United States or Asia), so data may be transferred across borders.

Subscription purchases and payments are processed by Apple under its own privacy policy and do not pass through the providers above.

Apart from the above, and where required by law or needed to protect the safety of users or others, we do not share data with third parties.

## 4. Retention and security

- Photos: not stored; discarded after processing.
- Age, weight, allergens, health conditions: not stored.
- Subscription transaction information: not stored; verified per request only.
- App identifier and free-analysis count: kept while the service operates, so reinstalling does not reset the count.
- Daily photo scan counts: kept for today and yesterday only, then deleted automatically.
- PawPoints balance, product codes and redemption records: kept while the service operates. Award times are kept for 8 days, monthly totals for the current and previous two months, and unused points tokens for up to about two hours.
- Product data and anonymous scan records: kept while the service operates. Because they contain no identifiers, we cannot locate or delete a particular user's records.
- Encrypted database backups: kept for 30 days, so data deleted from the live database is gone from backups within 30 days.
- On-device data: kept on your device until you delete the App.
- Website allergen checks: allergen check content is not stored; searches with no result are kept as described in 1.14. Choices saved in your browser stay there until you clear the site's data.
- Android waitlist: kept until we send the Android launch notification, then deleted within 30 days. If we decide not to release an Android version, we delete the list within 30 days of that decision.
- In-app feedback: kept for 12 months, then deleted.
- Product searches with no result (1.14): 90 days; expired records are deleted at the next write, so slightly later when usage is low. Encrypted backups are kept for up to 30 more days.

The automatic deletions above run as our server handles requests. If the service sees very little use, some records may be kept a little longer than stated, until the next clean-up runs.

All traffic between the App and our server is encrypted with HTTPS. The database can be accessed only by our server and our encrypted backup process; the App cannot connect to it directly.

## 5. Your choices and rights

- **Camera access** can be turned off at any time in iOS Settings. You then cannot take photos in the App, but you can still pick a photo from your library, search manually and view existing records. Picking a photo uses Apple's system photo picker, so the App receives only the photo you choose and never has access to your whole library.
- **Health conditions are optional.**
- **Subscriptions** can be managed or cancelled at any time in iOS Settings → your name → Subscriptions.
- **Deleting data**: deleting the App removes all on-device data, but not the server records tied to your app identifier (free-analysis count and PawPoints). Otherwise, reinstalling would reset them. PawPoints cannot currently be switched off in the App, and there is currently no way to delete these server records (see "Requests we cannot identify" below).
- **Your rights**: depending on where you live (for example under the EU or UK GDPR, Taiwan's Personal Data Protection Act or the California CCPA), you may have the right to access, correct, delete or receive a copy of your data, to restrict its processing, and to object to processing based on legitimate interests. In the EEA and UK you can also complain to your local data protection authority.
- **Android waitlist**: you can leave the waitlist and have your entry deleted at any time by writing to pawlaris@sentiralabs.app from the address you signed up with. Unlike the App's server records, we can find and delete your waitlist entry, because it is tied to your email.
- **In-app feedback**: before sending, you can leave the consent box unticked or tap Cancel or Skip, and nothing is sent. Feedback contains no identifier, so once it is sent we cannot tell which feedback is yours and cannot withdraw, provide or delete an individual piece of feedback on request (GDPR Art. 11). Feedback is deleted automatically after 12 months. Withdrawing consent does not affect the lawfulness of processing before the withdrawal.
- **Requests we cannot identify**: the App's server records are tied only to the app identifier. We hold no name, email or other detail that would let us match a message from you to those records (the waitlist in 1.11 is kept separately and never linked to them), and the App does not currently show you the identifier. We are therefore unable to identify your records, so we cannot currently act on requests to access, copy or delete them (GDPR Art. 11). If we add a way to make such requests from within the App, we will update this policy. You can still contact us with any question about your privacy.

## 6. Children's privacy

The App is not directed to children under 13, and we do not knowingly collect personal information from children.

## 7. Changes to this policy

If the App changes in ways that affect how data is handled (for example adding accounts or cloud sync), we will update this policy and its effective date, and highlight significant changes in the App or on this page.

## 8. Contact

Support<br>
Sentira Labs<br>
P.O. Box 36<br>
Tamkang University / Tamsui<br>
New Taipei City 251928<br>
Taiwan<br>
Email: [pawlaris@sentiralabs.app](mailto:pawlaris@sentiralabs.app)

---

© 2026 Sentira Labs
