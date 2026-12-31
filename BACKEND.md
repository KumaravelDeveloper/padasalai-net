# Switching on the backend

The backend is written and tested, but it needs a Firebase project that belongs to **you**. Until step 5 is done the site stays a preview: accounts are kept in each visitor's browser.

It uses Firebase's free plan (Spark). No card is needed. If the free daily limits are ever reached, saving stops until the next day; you are not charged.

## 1. Create the project

1. Open <https://console.firebase.google.com> and sign in with the Google account that should own the site.
2. Press **Create a project**, name it `padasalai-net`, and turn Google Analytics **off**.

## 2. Turn on logins

1. In the menu open **Authentication**, then **Get started**.
2. Choose **Email/Password**, switch on the first option only, and save.
3. Open **Settings**, then **Authorized domains**, and add `kumaraveldeveloper.github.io`.

## 3. Create the database

1. In the menu open **Firestore Database**, then **Create database**.
2. Pick the location `asia-south1` (Mumbai). It cannot be changed later.
3. Choose **production mode**.
4. Open the **Rules** tab, delete what is there, paste everything from [`firestore.rules`](firestore.rules), and press **Publish**. **Do not skip this.** These rules are what keeps people's details private and stops anyone giving themselves Plus.

## 4. Get the config

1. Press the gear, then **Project settings**. Under **Your apps** press the web icon `</>`.
2. Name it `Padasalai` and register it. Leave "Firebase Hosting" unticked.
3. Copy the `firebaseConfig = { ... }` block. These values are public by design and safe to share. Never share a **service account** key or a password.

## 5. Attach it

In `assets/js/config.js`, replace `firebase: null` with the block:

```js
window.CONFIG = {
  firebase: {
    apiKey: '...',
    authDomain: '...',
    projectId: '...',
    appId: '...'
  },
  upi: ''
};
```

Publish to `master`. The demo buttons and the preview note disappear by themselves.

## 6. Make yourself the owner

1. On the site, create a **teacher** account for yourself.
2. In the console open **Authentication**, **Users**, and copy your **User UID**.
3. Open **Firestore Database** and press **Start collection**. Collection ID: `admins`. Document ID: paste your UID. Add one field, `note`, with the text `owner`, and save.
4. Refresh the site. **Owner page** now shows in the side menu under Account.

Only the console can make owners. The site cannot, on purpose.

## 7. Open payments

Put your UPI ID in `upi: ''` in `config.js`. Do this last: from then on people pay real money.

## Every day

Open the **Owner page**:

- **Teachers to approve.** Approve people you know teach. Until then they have the library and games, not the planner or class lists.
- **Payments to check.** Find the 12-digit reference **and** the amount in your bank or UPI app, then press **Money received**. The months are added at once. **Not found** tells the person to check their number.

## Good to know

- Logins are by email. Mobile number logins need paid SMS.
- Accounts made during the preview do not move across. People sign up again.
- Reset and confirmation emails come from Firebase and often land in spam. Their wording is under **Authentication**, **Templates**.
- Games run in the visitor's browser, so a determined student could give themselves extra coins. Coins have no money value. Plus cannot be faked this way.
- Prices are in two places, `PLANS` in `assets/js/pay.js` and `price` in `firestore.rules`. Change both, then publish the rules again.
- Most students are under 18. Sign-up asks them to confirm that a parent agrees, but India's DPDP Act expects that agreement to be *verifiable*. Get advice before you promote the site to schools.

## For developers

| File | What it does |
| --- | --- |
| `assets/js/config.js` | Project config and UPI ID |
| `assets/js/cloud.js` | Connects `Auth` and `Store` to Firebase; payments and owner actions |
| `assets/js/views-admin.js` | Owner page and the "Your information" page |
| `assets/js/vendor/firebase.js` | The parts of the Firebase SDK the site uses, in one file |
| `firestore.rules` | Who may read and change what |
| `backend/` | Builds the SDK file and tests the rules |

```bash
cd backend && npm install && npm run build && npm test
```

The tests need Java 21 or newer.
