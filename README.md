# Padasalai.Net

A static site for GitHub Pages: public library, student login and teacher login, in Tamil and English. No build step.

## Structure

| Path | What it holds |
| --- | --- |
| `index.html` | Page shell |
| `assets/js/data.js` | Every class, subject and link. **Edit this to add or fix a link** |
| `assets/js/auth.js` | Accounts: log in, register, reset, log out |
| `assets/js/store.js` | Saved links, planner and class lists for each account |
| `assets/js/ui.js` | Language switch, icons, brand mark, link rows |
| `assets/js/views-public.js` | Home, textbooks, materials, papers, exams, teachers, contact |
| `assets/js/views-auth.js` | Log in, create account, reset password, the morning scene and password rules |
| `assets/js/questions.js` | Game corner questions. **Edit this to add or fix a question** |
| `assets/js/character.js` | The player's character: every design and its price in coins |
| `assets/js/views-game.js` | Game corner: list, game, character designer |
| `assets/js/pay.js` | Padasalai Plus: prices, checkout, UPI |
| `assets/js/vendor/qrcode.js` | QR code drawing (qrcode-generator 2.0.4, MIT), fetched only when a payment QR is shown |
| `assets/js/views-portal.js` | Student and teacher dashboards |
| `assets/js/shell.js` | The frame after login: side menu, top bar, phone bar, reminders, Ctrl K search |
| `assets/js/app.js` | Addresses, header, footer, events |
| `assets/css/site.css` | All styles |
| `hook-video.html` | The 17-second video, loaded when someone presses play |

## Addresses

`#home` `#textbooks-10` `#materials-12` `#papers-11` `#competitive` `#teachers` `#contact`
`#games` `#games-play` `#games-character` `#plus` `#plus-m1` (checkout: `m1`, `m3`, `m12`)
`#login-student` `#login-teacher` `#register-student` `#register-teacher` `#reset-student`
`#student` `#student-planner` `#student-saved` `#student-profile`
`#teacher` `#teacher-planner` `#teacher-lists` `#teacher-saved` `#teacher-profile`

Anyone logged in sees every page except `#home` inside the app frame. Dark colours are a choice kept in the browser (`padasalai.theme`).

Competitive exams live in the `COMP` list in `data.js`: official website, application page, how to apply, and a dated `news` line that disappears after its last day. Check them each season. Someone logged in as a student never sees teacher exams or the teachers page.

## Game corner

Four kinds of question: multiple choice, fill in the blanks, match, true or false. Each right answer moves the character towards school and earns coins, which buy clothes and hats. Coins cannot be bought with money. Guests can play; their coins move into the account when they log in.

## Taking payments

Prices are in `PLANS` in `pay.js`. Checkout is a **marked test that takes no money** until both are true:

1. `CFG.upi` in `pay.js` holds the UPI ID that receives the money.
2. Accounts are on a server (`Auth.DEVICE_ONLY` is `false`).

Then checkout shows a UPI QR code and a button that opens a UPI app, and asks for the 12-digit reference. The payment stays "waiting" until the owner finds it in the bank and sets `plus.state` to `on` **on the server**. Never let the browser do that: anyone could switch Plus on for free. A payment company such as Razorpay can do this check automatically; it also needs a server.

## Before real users log in

GitHub Pages cannot check passwords, so `auth.js` keeps accounts **in the visitor's own browser**. The screens all work, but this is a preview, not security: accounts do not follow a person to another device, and passwords cannot be reset.

To go live, connect an accounts service (for example Firebase or Supabase):

1. In `auth.js`, replace `signIn`, `register`, `requestReset`, `current`, `update`, `remove` and `signOut` with calls to the service, returning the same shapes. `current` and `update` are used synchronously, so keep a cached copy of the signed-in profile.
2. Set `DEVICE_ONLY` to `false`. This removes the preview note and the demo buttons.
3. In `store.js`, save to the service instead of `localStorage`.
4. Verify teachers on the server before giving them anything students should not see. Today anyone can choose "Teacher".
5. Most students are under 18: get advice on parental consent under India's DPDP Act before collecting their details.

## Try it locally

Open `index.html`, or run `python3 -m http.server` in this folder.
