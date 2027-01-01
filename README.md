# Health Assistant

An AI medical report explainer for patients in Bangladesh. It reads laboratory reports, marks each value by fixed rules, and explains the result in simple Bangla and English. It also lets a patient write down daily measurements such as blood pressure and blood sugar.

Course: CSE4104, AI-Based Software Project Development
Section: 7B
Team: CSE4104-7B-T06
University: Northern University of Business and Technology, Khulna

Submitted to: Md. Riaz Mahmud, Assistant Professor, Department of Computer Science and Engineering, Northern University of Business and Technology, Khulna.

## Important notice

Health Assistant is a reading aid, not a medical opinion. The system never diagnoses and never suggests medicine, and every result tells the user to consult a doctor. High, low and normal flags and urgent values are decided by fixed rules in code, never by an AI model.

## Team

| Name | Student ID | Role |
|---|---|---|
| MD. Huzaifa Orfa Siam Uddin (Team Leader) | 11230321258 | AI Integration, Data, Database, QA, Documentation and Deployment |
| MD Tanzir Rana Rubence | 11230321262 | Backend |
| Mahim Islam Medul | 11230321409 | Frontend |

## What it does

1. A patient uploads a typed PDF report or a photo of a report.
2. The system reads the test names, values, units and reference ranges.
3. Code compares each value with its reference range and marks it normal, high or low. Values in a critical range raise an urgency banner that tells the user to see a doctor soon, without naming a condition.
4. The result is explained in simple Bangla and English, with a fixed doctor notice.
5. Reports are saved in a private account, so values can be followed over time and shown to a verified doctor that the patient chooses.
6. Between reports, the patient can write down daily measurements in a daily health log. Code marks them by fixed rules in the same way.

The rules table covers 18 tests in six categories: blood count, kidney, cholesterol and fats, liver, blood sugar and thyroid. A test outside the table is marked unknown and the user is asked to check it. It is never marked normal.

## Features and status

| Feature | Status |
|---|---|
| Registration and login for patients and doctors, with JWT, bcrypt and role based access | Done |
| Login and registration pages with a lamp design. A cord on the lamp switches the light between gold and teal | Done |
| Several health profiles per account, for self and family members | Done |
| Upload of typed PDF reports and JPG or PNG photos, up to 8 MB | Done |
| Photo reading with OCR, English only | Done |
| Text parser, with optional AI reading when the parser finds fewer than three values | Done |
| Rule engine for normal, high and low flags | Done |
| Urgent value check and urgency banner | Done |
| Verify marks for uncertain values, and user correction of values | Done |
| Decimal point check. A value far above its reference range is compared with the same value divided by 10 or 100, and a note shows the possible original value for the user to verify. An urgent value gets a stronger note | Done |
| Blood glucose written in mmol/L is converted for the check against the adult range and the urgent limits. The report keeps its own unit and the range is shown in that unit | Done |
| Bangla and English explanations from fixed text, and a doctor notice on every result | Done |
| Original file stored privately and shown beside the values | Done |
| History, trend charts with plain language change notes, and a one page clinician summary | Done |
| Delete a report with its values, shares and stored file | Done |
| Follow up questions about a report, answered by the AI with filters and rate limits | Done |
| A list of questions to ask the doctor, made from the flagged values | Done |
| Daily health log. Blood pressure, pulse, blood sugar, weight and temperature, with rule based flags and an urgency message for urgent values | In progress. The table, the API, the page and the Postman tests are built, and testing continues |
| Account page. Change the name and the password, and log out of every device. A password change ends all earlier sessions | Done |
| Chart of the daily measurements on the daily log page, one chart for each measurement, with dots in the colour of the flag | Done |
| Dashboard with live counts, the values that need attention, the latest reports and the latest daily measurement | Done |
| Read the explanations aloud | Done, but it needs a voice for the language on the device. Computers often have no Bangla voice |
| Camera button on the upload page for phones | Done |
| Landing page and a responsive Bangla and English interface, with a page title for every route | Done |
| Installable app with a manifest, icons, a service worker and an offline notice | Done, basic |
| Doctor accounts and profiles, with verification by an admin | Done |
| Patient controlled report sharing with a stop sharing button | Done |
| Written consultations between a patient and a verified doctor | Done |
| Postman collection of the API, with a status test on every request | Done |
| Evaluation on a hand made answer sheet | In progress |
| Deployment on Supabase, Render and Vercel | Done. The AI features are switched on in the live site |
| Compare two reports side by side | Planned |
| Reports with several pages | Planned |
| Usage counts for the admin | Planned |

Out of scope: diagnosis, medicine advice, diet plans, prescriptions, video calls, real payments, appointment booking, and any medicine shop or ambulance service.

## Daily health log

A patient can write down measurements for the chosen health profile. The page is /daily-log, and the latest entry also appears on the dashboard.

An entry can hold these values. Every value is optional, but at least one is needed.

1. Blood pressure, as an upper and a lower number. Both are needed together, and the upper number must be larger.
2. Pulse.
3. Blood sugar in mmol/L, with the time of the measurement: fasting, after a meal or any time.
4. Weight in kilograms.
5. Temperature in degrees Celsius.
6. A short note of up to 300 characters.

More than one entry per day is allowed, for example a morning and an evening blood pressure. The date cannot be in the future. The website always sends the local date of the user. An API call with no date uses the UTC date of the server.

The server rejects numbers outside these limits: upper pressure 50 to 300, lower pressure 30 to 200, pulse 20 to 250, blood sugar 0.5 to 60, weight 1 to 500 and temperature 30 to 45.

### How the flags work

Flags are worked out by code each time entries are read. They are not stored, so a change in a range applies to old entries too. Weight has no flag, because a weight range needs the height.

| Measurement | Normal range | Urgent when |
|---|---|---|
| Upper pressure | 90 to 139 | below 80 or 180 and above |
| Lower pressure | 60 to 89 | below 50 or 120 and above |
| Pulse | 60 to 100 | below 40 or 130 and above |
| Temperature | 36.1 to 37.5 | below 35 or 39.5 and above |
| Blood sugar, fasting | 3.9 to 6.0 | below 3.0 or 16.7 and above |
| Blood sugar, after a meal or any time | 3.9 to 7.7 | below 3.0 or 16.7 and above |

An urgent value raises the same urgency message as an urgent report value. It tells the user to see a doctor soon and never names a condition.

These ranges are general values for adults, written by the team. They have not been reviewed by a clinician. Flags of high, low and normal are shown only for a profile that has a birth year and is 18 years old or more. A profile without a birth year gets no flags, but an urgent value still raises the urgency message, because a dangerous value is dangerous at any age. A profile that is under 18 gets neither flags nor urgent messages, because the ranges are for adults. In both cases the values are saved and shown.

Daily log entries belong to the account and are filtered by the owner on every query. They are never sent to the AI service. Deleting a profile or an account deletes its entries.

### Chart

Below the table, a chart shows how one measurement changes over time. The user chooses upper pressure, lower pressure, pulse, blood sugar, weight or temperature. A chart needs at least two entries of the chosen measurement. When a day has more than one entry, the entries are numbered on the date axis. Each dot has the colour of its flag, and a dot is grey when there is no flag, as for weight and for a profile that gets no flags. The chart has no band for the normal range, because the ranges live on the server.

## Telemedicine extension

After the SRS was written, a doctor side was added. The SRS lists payments and appointment booking as out of scope, so this extension is a scope change that needs the supervisor's approval. It has no payments, no booking, no video calls and no prescriptions.

1. A doctor registers with a specialty and a BMDC number. The account stays hidden from patients until an admin verifies it. The admin must compare the number with the official BMDC list.
2. A patient chooses which verified doctor can read which report, and can stop sharing at any time. Access ends at once.
3. A doctor reads only the reports that are shared, in a read only view without the patient's email address.
4. A patient and a doctor can write to each other in a consultation. The chat warns doctors not to write medicine names or doses, and tells patients that a real doctor writes and that the chat is not for emergencies.

## User roles

| Role | What the role can do |
|---|---|
| Patient | Upload reports, read results, correct values, follow history and trends, keep a daily health log, ask questions, share reports with verified doctors, start consultations |
| Doctor | Edit the own profile, read reports that patients share, write in consultations |
| Admin | Verify or reject doctors. An admin cannot read other people's consultations |

An account becomes an admin only through a script run on the server. There is no way to become an admin through registration.

## Technology stack

| Area | Choice |
|---|---|
| Frontend | React 18, Vite, React Router, Axios, Recharts, plain CSS |
| Backend | Node.js, Express 4 |
| Database | PostgreSQL |
| Authentication | JWT and bcrypt, with roles |
| File upload | Multer |
| Reading reports | pdf-parse for typed PDFs, tesseract.js for photos, an optional AI model |
| AI service | An OpenAI compatible chat endpoint. A Gemini model is used in testing |
| API testing | A Postman collection made by a Node.js script |
| Evaluation | A Node.js script and a Python scoring script |
| Hosting plan | Supabase for the database, Render for the API, Vercel for the website |

## Repository structure

```
Health-Assistant/
  client/        React web application
  server/        Express API, database scripts, rule engine
  evaluation/    Scoring script for the answer sheet
  postman/       Postman collection of the API and the script that makes it
```

Inside server: `database` holds the SQL files, and `src` holds config, controllers, data, middleware, models, prompts, routes, scripts and services.

## Run locally

Requirements: Node.js and PostgreSQL.

1. Create a PostgreSQL database named health_assistant.
2. Copy server/.env.example to server/.env and fill in the values described below.
3. Copy client/.env.example to client/.env.
4. Install the packages and create the tables.

```
cd server
npm install
node src/scripts/runSql.js database/schema.sql database/telemedicine.sql database/report_files.sql database/daily_logs.sql database/account_security.sql
```

5. Start the API.

```
npm run dev
```

6. Start the website in a second terminal.

```
cd client
npm install
npm run dev
```

7. Open http://localhost:5173. The API runs on port 5000.

The SQL files use IF NOT EXISTS, so the script can be run again without harm. It prints the table names when it finishes. Ten tables are expected.

### Server environment variables

| Variable | Purpose |
|---|---|
| PORT | Port of the API. The default is 5000 |
| NODE_ENV | development or production |
| DATABASE_URL | Connection string of the PostgreSQL database |
| DATABASE_SSL | true for a hosted database such as Supabase, false for a local one |
| DB_POOL_MAX | Optional. The largest number of database connections. The default is 5 |
| JWT_SECRET | A random secret of at least 32 characters. The server refuses to start with a shorter one |
| JWT_EXPIRES_IN | Token lifetime. The default is 7d |
| CLIENT_URL | Address of the website, without a trailing slash. Required in production |
| MAX_FILE_SIZE_MB | Largest upload. The value 8 is used |
| AI_BASE_URL, AI_API_KEY, AI_MODEL | Optional AI service. If any is empty, AI is switched off and the text parser still works |

A good secret can be made with this command.

```
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### Client environment variable

| Variable | Purpose |
|---|---|
| VITE_API_URL | Address of the API, for example http://localhost:5000/api |

### Notes

1. The first time a photo is read, tesseract.js downloads English language data, so an internet connection is needed once. The file eng.traineddata is created in the server folder and is ignored by git.
2. Environment files such as .env are never committed.

## Scripts

Run these from the server folder.

| Command | Purpose |
|---|---|
| node src/scripts/runSql.js file.sql ... | Applies SQL files to the database named by DATABASE_URL |
| node src/scripts/makeAdmin.js email | Gives an existing account the admin role |
| node src/scripts/checkPlausibility.js | Runs the test cases of the decimal point check and the urgent value check |
| node src/scripts/checkUnits.js | Runs the test cases of the blood glucose unit conversion and its urgent limits |
| node src/scripts/runEvaluation.js | Reads the synthetic reports and writes predictions. Add --ai to allow the AI fallback |
| python ../evaluation/scripts/score.py --split dev | Scores the predictions against the answer sheet |

Run this from the main folder of the repository to make the Postman collection again.

```
node postman/generate.cjs
```

## API overview

All routes start with /api. A JWT is sent in the Authorization header.

| Group | Routes |
|---|---|
| Health | GET /health |
| Auth | POST /auth/register, POST /auth/register-doctor, POST /auth/login, GET /auth/me, PUT /auth/me, PUT /auth/password, POST /auth/logout-all |
| Profiles | GET, POST /profiles and PUT, DELETE /profiles/:id |
| Reports | POST, GET /reports, GET, DELETE /reports/:id, GET /reports/:id/file, PUT /reports/:id/values/:valueId, POST /reports/:id/ask |
| Trends | GET /trends, GET /trends/:testKey |
| Daily logs | GET, POST /daily-logs and DELETE /daily-logs/:id |
| Doctors | GET /doctors, GET /doctors/:id, GET and PUT /doctors/me |
| Admin | GET /admin/doctors, PUT /admin/doctors/:id/status |
| Sharing | POST /shares, GET /shares/report/:reportId, DELETE /shares/:id, GET /shares/incoming, GET /shares/incoming/:reportId, GET /shares/incoming/:reportId/file |
| Consultations | GET, POST /consultations, GET /consultations/:id, POST /consultations/:id/messages, PUT /consultations/:id/close |

Error codes: 400 invalid input, 401 not logged in, 403 role not allowed, 404 not found or not yours, 409 conflict, 413 file too large, 422 report could not be read, 429 too many requests.

## API testing with Postman

The postman folder holds a collection of 59 requests in 13 folders, one folder for each group of the API, with folders for negative tests and cleanup. Every request has a status test, and the daily log requests also check the flags and the urgency message.

1. Import postman/CSE4104-7B-T06_APICollection.json into Postman.
2. Set the baseUrl variable. The default is http://localhost:5000/api.
3. Run the login request of a role before the requests of that role. The request saves the token in a variable, and later requests use it.
4. Run the requests of a folder in order. Requests save ids such as profileId and reportId in variables for the next ones.
5. Run the Account folder last and in one go. It changes the password of the test patient and changes it back, and its last requests end the session.

The collection is made by postman/generate.cjs. Change the script and run it again, and do not edit the JSON file by hand.

## Security and privacy

1. Passwords are stored only as bcrypt hashes with a cost of 12. Tokens are signed and expire. The role is read from the database on every request.
2. Rate limits apply to all routes, with stricter limits on registration, login, upload and follow up questions.
3. Uploads accept only PDF, JPG and PNG, within a size limit, with random file names and a check of the first bytes of the file.
4. Every query filters by the owner. A resource that belongs to someone else returns 404. Doctor routes and patient routes accept different roles.
5. The original report file is stored in the database. In the application it can be opened only by its owner and by a doctor with an active share, and it is deleted together with the report. The file is not encrypted separately, so anyone with access to the database could read it.
6. Before text goes to the AI service, lines that look like personal details are dropped. These are lines with labels such as name, age, sex, phone, address or email, lines with an email address or a mobile number, and lines with a long ID number. This filter is not perfect. A name on a line without a label can still be sent, so the AI option is off by default and the user chooses it on every upload.
7. Logs never contain report content. Secrets live only in environment files.
8. Daily log entries are never sent to the AI service.
9. Every token carries a version number of the account. A password change or the log out everywhere button raises the number, so every earlier token is refused at once, and a stolen token stops working.
10. After 5 wrong passwords in a row, an account is locked for 15 minutes, even for the right password. This is on top of the limit for each address. A wrong password costs the same time whether the email exists or not, so the time of an answer does not show which emails are registered.
11. The API sends security headers through helmet. The website sends a basic set of headers through vercel.json. It sends no Content-Security-Policy, because the pages load fonts and icons from other websites, and a wrong policy would break the site.
12. The code does not insert user text as HTML, and npm audit reported no known vulnerability in the production packages when this was written.

This repository contains no real patient data. Development uses synthetic reports and test accounts. The answer sheet and the synthetic reports are kept outside version control.

## How the AI is used

1. **Reading values.** The text parser runs first. The AI is called only if the user allows it, the AI settings exist, and the parser found fewer than three values. Every value from the AI is checked against the report text. A number or a test name that is not in the text is dropped, and weak values are marked for the user to verify.
2. **Follow up questions.** A patient can ask a short question about a report. The AI sees only the test names, values, ranges and flags. A question with diagnosis or medicine words never reaches the AI. An answer that contains such words, or a number that is not in the report, is replaced by a fixed refusal. The server adds the urgency message, never the AI.
3. **What the AI never does.** It never decides high, low or normal, never decides what is urgent, never writes the explanations, and never writes the doctor notice. The daily health log does not use the AI at all.

### Evaluation

On a pilot set of two synthetic reports with 16 values, reading with the parser alone gave 62.5 percent value accuracy (10 of 16). The parser plus the AI gave 100 percent (16 of 16). The parser read none of the six values of the report with an unusual layout, including a critical platelet count, and the AI fallback recovered all of them. The set is small and both reports were used while the system was built, so these numbers show that the approach works and not how well it performs in general. A larger answer sheet and a locked test split are still to be made.

## Installable app

The website has a manifest, icons and a simple service worker. It keeps the app shell and the static files, so the app opens without a connection and shows an offline notice. It never keeps API responses, so reports and results always need a connection. Fonts and icons that come from other websites are not kept. The service worker is not registered on the development port 5173. To try it, run npm run build and npm run preview in the client folder.

## Deployment

| Part | Platform | Status |
|---|---|---|
| Database | Supabase PostgreSQL | Live, with ten tables and the account security columns |
| API | Render | Live |
| Website | Vercel | Live |
| Live website | https://health-assistant-two-theta.vercel.app | Open it before a demonstration |

Notes for deployment:

1. Render cannot connect over IPv6, and the direct Supabase connection is IPv6 only on the free plan. Use the Supabase session pooler connection string as DATABASE_URL.
2. Set DATABASE_SSL=true and NODE_ENV=production, and set CLIENT_URL to the website address without a trailing slash.
3. Set VITE_API_URL on Vercel to the address of the Render API followed by /api.
4. Run node src/scripts/runSql.js database/daily_logs.sql database/account_security.sql with DATABASE_URL pointing to Supabase. Without the second file, nobody can log in on the live site, because the server reads the token version of the account.
5. Free plans pause idle services. Open the site before a demonstration, because the first request after a pause can take about a minute.
6. CLIENT_URL must match the address of the website exactly, with no slash at the end. A slash or a different address makes the browser block every request.
7. The live site has the AI switched on through three environment variables on Render. Remove them to switch the AI off, and the rest of the site keeps working.

## Known limitations

1. Scanned PDFs are not read. The user is asked to upload a clear photo as JPG or PNG.
2. OCR reads English only. A blurry, tilted or dark photo can be misread, so values from weak photos are marked for the user to verify.
3. The AI reads English reports only. Reports printed in Bangla are not supported.
4. The privacy filter before the AI is a best effort filter, as described above.
5. The filters for follow up answers are word lists and a number check. They were tested by the team on a small set of questions, so a doctor should review them before real use.
6. Doctors write free text, so nothing in code can fully stop a doctor from naming a medicine. The chat page shows a warning instead.
7. The BMDC number is checked by an admin by hand. A number typed by a doctor is not proof of registration.
8. The original files are stored in the database without separate encryption.
9. Reading aloud needs a voice for the language on the device. Bangla voices are often missing on computers.
10. The consultation chat refreshes every 8 seconds, which costs data on very slow networks. The main script file of the website is large, about 784 kilobytes before compression.
11. Rate limit counters are kept in the memory of the server, so they restart with the server and are not shared between several instances. The plain logout button only removes the token from the browser. A token stays valid until it expires, unless the user changes the password or uses log out everywhere.
12. There are no automated tests yet. Testing uses scripts, the Postman collection and a manual checklist.
13. Bangla explanations still need review by a person, and the safety checks have not been reviewed by a clinician.
14. The decimal point check only looks for values far above the reference range. It cannot find a value that lost a digit and became smaller, and a value that is truly very high can be marked by mistake. The note is only a hint, so the user must compare it with the original report. The check never changes a flag, and an urgent value stays urgent.
15. The ranges of the daily health log are general values for adults and have not been reviewed by a clinician. A doctor may set different targets for a patient. A profile that is under 18 gets no flags and no urgent messages, so a dangerous daily value of a child is not warned about. A profile without a birth year gets urgent messages only.
16. Blood sugar in the daily log is entered in mmol/L only. A value from a meter that shows mg/dL must be converted first. Error messages from the server on the daily log form appear in English, even when the interface is in Bangla.
17. Only blood glucose can be read in two units, mg/dL and mmol/L. A test in an unknown unit is shown as unchecked and is never marked normal. The urgent limits of blood glucose have not been verified by a clinician. When the report prints its own range, that range is used and the unit is not converted.
18. The chart of the daily health log is made from the latest 60 entries, so older entries do not appear in it. It shows no band for the normal range.
19. The email of an account cannot be changed, because the site cannot send a message to check a new address.
20. The account lock can be used against the owner. Someone who knows an email can lock that account for 15 minutes by typing wrong passwords.
21. The token is kept in the browser storage and not in a cookie, so a script that runs inside the page could read it. The code inserts no user text as HTML, which keeps this risk low, but it does not remove it.
22. There is no check by email, no two step login and no password reset by email. The security work was made by the team and was not tested by an outside expert.