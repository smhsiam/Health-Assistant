const fs = require('fs');
const path = require('path');

const patient = { email: 'patient.test@example.com', password: 'Test12345' };
const doctor = { email: 'doctor.test@example.com', password: 'Test12345' };

const groups = [
  'Health',
  'Authentication',
  'Profiles',
  'Reports',
  'Trends',
  'Daily log',
  'Doctors',
  'Admin',
  'Report sharing',
  'Consultations',
  'Negative tests',
  'Cleanup',
  'Account',
];

const defs = [];

const add = (group, name, method, route, opts) => {
  defs.push({ group, name, method, route, ...opts });
};

const form = (fields) => fields;

add('Health', 'Check the server', 'GET', 'health', {
  auth: false,
  status: 200,
  access: 'Public',
  note: 'Shows that the server runs and whether the AI service is configured.',
});

add('Authentication', 'Register a patient', 'POST', 'auth/register', {
  auth: false,
  status: 201,
  access: 'Public',
  note: 'Creates a patient account and a default profile. Rate limited.',
  body: { name: 'Test Patient', ...patient },
});
add('Authentication', 'Register a doctor', 'POST', 'auth/register-doctor', {
  auth: false,
  status: 201,
  access: 'Public',
  note: 'Creates a doctor account in the pending state. Rate limited.',
  body: {
    name: 'Dr Test',
    ...doctor,
    specialty: 'Medicine',
    bmdcNumber: 'TEST12345',
  },
});
add('Authentication', 'Log in as a patient', 'POST', 'auth/login', {
  auth: false,
  status: 200,
  access: 'Public',
  note: 'Returns a JWT and saves it in the token variable.',
  body: patient,
  save: ["if (data.token) { pm.collectionVariables.set('token', data.token); }"],
});
add('Authentication', 'Log in as a doctor', 'POST', 'auth/login', {
  auth: false,
  status: 200,
  access: 'Public',
  note: 'Returns a JWT and saves it in the token variable.',
  body: doctor,
  save: ["if (data.token) { pm.collectionVariables.set('token', data.token); }"],
});
add('Authentication', 'Log in as an admin', 'POST', 'auth/login', {
  auth: false,
  status: 200,
  access: 'Public',
  note: 'Change the email and password to your admin account. Returns a JWT and saves it in the token variable.',
  body: { email: 'admin@example.com', password: 'ChangeThis123' },
  save: ["if (data.token) { pm.collectionVariables.set('token', data.token); }"],
});
add('Authentication', 'Current user', 'GET', 'auth/me', {
  status: 200,
  access: 'Any logged in user',
  note: 'Returns the user behind the token, including the role.',
});

add('Profiles', 'List profiles', 'GET', 'profiles', {
  status: 200,
  access: 'Patient, admin',
  note: 'Saves the first profile id in the profileId variable.',
  save: [
    "if (data.profiles && data.profiles[0]) { pm.collectionVariables.set('profileId', data.profiles[0].id); }",
  ],
});
add('Profiles', 'Add a family profile', 'POST', 'profiles', {
  status: 201,
  access: 'Patient, admin',
  note: 'Adds a profile for a family member. At most 10 profiles.',
  body: { name: 'Test Mother', relation: 'mother', birthYear: 1960, sex: 'female' },
  save: [
    "if (data.profile) { pm.collectionVariables.set('familyProfileId', data.profile.id); }",
  ],
});
add('Profiles', 'Update own profile', 'PUT', 'profiles/{{profileId}}', {
  status: 200,
  access: 'Owner',
  note: 'Updates the birth year and sex used for reference ranges.',
  body: { name: 'Test Patient', birthYear: 1995, sex: 'male' },
});

add('Reports', 'Upload a report', 'POST', 'reports', {
  status: 201,
  access: 'Patient, admin',
  note: 'Choose a PDF, JPG or PNG in the file field. Saves the report id and the first value id.',
  form: form([
    { key: 'profileId', value: '{{profileId}}', type: 'text' },
    { key: 'reportDate', value: '2026-11-20', type: 'text' },
    { key: 'useAi', value: 'false', type: 'text' },
    { key: 'file', type: 'file', src: [] },
  ]),
  save: [
    "if (data.report) { pm.collectionVariables.set('reportId', data.report.id); }",
    "if (data.values && data.values[0]) { pm.collectionVariables.set('valueId', data.values[0].id); }",
  ],
});
add('Reports', 'List reports', 'GET', 'reports', {
  status: 200,
  access: 'Patient, admin',
  note: 'Lists the reports of one profile with counts.',
  query: [['profileId', '{{profileId}}']],
});
add('Reports', 'Open a report', 'GET', 'reports/{{reportId}}', {
  status: 200,
  access: 'Owner',
  note: 'Returns the values, flags, explanations and whether the original file is stored.',
});
add('Reports', 'Original file of a report', 'GET', 'reports/{{reportId}}/file', {
  status: 200,
  access: 'Owner',
  note: 'Returns the stored original file.',
});
add('Reports', 'Correct a value', 'PUT', 'reports/{{reportId}}/values/{{valueId}}', {
  status: 200,
  access: 'Owner',
  note: 'The flag is calculated again by the rule engine.',
  body: { value: 12.4, unit: 'g/dL' },
});
add('Reports', 'Ask a question about a report', 'POST', 'reports/{{reportId}}/ask', {
  status: 200,
  access: 'Owner',
  note: 'Needs the AI service. At most 5 questions per minute.',
  body: { question: 'Which of my values need attention?', lang: 'en' },
});

add('Trends', 'List trends', 'GET', 'trends', {
  status: 200,
  access: 'Patient, admin',
  note: 'Lists the tests that appear in the reports of a profile.',
  query: [['profileId', '{{profileId}}']],
});
add('Trends', 'Trend of one test', 'GET', 'trends/{{testKey}}', {
  status: 200,
  access: 'Patient, admin',
  note: 'Set the testKey variable to a test of your reports. Returns 404 if the test is not found.',
  query: [['profileId', '{{profileId}}']],
});

add('Doctors', 'List verified doctors', 'GET', 'doctors', {
  status: 200,
  access: 'Patient, admin',
  note: 'Saves the first doctor id in the doctorId variable. The email is never shown.',
  query: [['specialty', 'Medicine']],
  save: [
    "if (data.doctors && data.doctors[0]) { pm.collectionVariables.set('doctorId', data.doctors[0].id); }",
  ],
});
add('Doctors', 'Show one doctor', 'GET', 'doctors/{{doctorId}}', {
  status: 200,
  access: 'Patient, admin',
  note: 'Only verified doctors are shown.',
});
add('Doctors', 'Own doctor profile', 'GET', 'doctors/me', {
  status: 200,
  access: 'Doctor',
  note: 'Log in as a doctor first.',
});
add('Doctors', 'Update own doctor profile', 'PUT', 'doctors/me', {
  status: 200,
  access: 'Doctor',
  note: 'The BMDC number and the status cannot be changed.',
  body: { experienceYears: 8, fee: 500, bio: 'General medicine. Test account.' },
});

add('Admin', 'List doctors by status', 'GET', 'admin/doctors', {
  status: 200,
  access: 'Admin',
  note: 'Log in as an admin first. The status is pending, verified, rejected or all.',
  query: [['status', 'pending']],
  save: [
    "if (data.doctors && data.doctors[0]) { pm.collectionVariables.set('doctorId', data.doctors[0].id); }",
  ],
});
add('Admin', 'Verify a doctor', 'PUT', 'admin/doctors/{{doctorId}}/status', {
  status: 200,
  access: 'Admin',
  note: 'Compare the BMDC number with the official list before verifying.',
  body: { status: 'verified' },
});

add('Report sharing', 'Share a report with a doctor', 'POST', 'shares', {
  status: 201,
  access: 'Patient, admin',
  note: 'Log in as the patient first. Saves the share id.',
  body: { reportId: '{{reportId}}', doctorId: '{{doctorId}}' },
  save: ["if (data.share) { pm.collectionVariables.set('shareId', data.share.id); }"],
});
add('Report sharing', 'Who can read a report', 'GET', 'shares/report/{{reportId}}', {
  status: 200,
  access: 'Owner',
  note: 'Lists the doctors with an active share.',
});
add('Report sharing', 'Reports shared with me', 'GET', 'shares/incoming', {
  status: 200,
  access: 'Doctor',
  note: 'Log in as the doctor first.',
});
add('Report sharing', 'Open a shared report', 'GET', 'shares/incoming/{{reportId}}', {
  status: 200,
  access: 'Doctor',
  note: 'Read only. No patient email. Returns 404 when the share is not active.',
});
add('Report sharing', 'Original file of a shared report', 'GET', 'shares/incoming/{{reportId}}/file', {
  status: 200,
  access: 'Doctor',
  note: 'Returns 404 when the share is not active.',
});
add('Report sharing', 'Stop sharing', 'DELETE', 'shares/{{shareId}}', {
  status: 200,
  access: 'Patient, admin',
  note: 'Doctor access ends at once.',
});

add('Consultations', 'Start a consultation', 'POST', 'consultations', {
  status: 201,
  access: 'Patient, admin',
  note: 'The report must already be shared with this doctor. Saves the consultation id.',
  body: { doctorId: '{{doctorId}}', reportId: '{{reportId}}' },
  save: [
    "if (data.consultation) { pm.collectionVariables.set('consultationId', data.consultation.id); }",
  ],
});
add('Consultations', 'List consultations', 'GET', 'consultations', {
  status: 200,
  access: 'Patient, doctor, admin',
  note: 'Shows only the consultations of the logged in user.',
});
add('Consultations', 'Open a consultation', 'GET', 'consultations/{{consultationId}}', {
  status: 200,
  access: 'Participants',
  note: 'Returns 404 for everyone else.',
});
add('Consultations', 'Write a message', 'POST', 'consultations/{{consultationId}}/messages', {
  status: 201,
  access: 'Participants',
  note: 'One to 2000 characters. Returns 409 when the consultation is closed.',
  body: { body: 'Hello doctor, I have a question about my report.' },
});
add('Consultations', 'Close a consultation', 'PUT', 'consultations/{{consultationId}}/close', {
  status: 200,
  access: 'Participants',
  note: 'Nobody can write after this.',
});

add('Negative tests', 'Wrong password', 'POST', 'auth/login', {
  auth: false,
  status: 401,
  access: 'Public',
  note: 'A generic message is returned for wrong credentials.',
  body: { email: 'nobody@example.com', password: 'Wrong12345' },
});
add('Negative tests', 'Weak password', 'POST', 'auth/register', {
  auth: false,
  status: 400,
  access: 'Public',
  note: 'The password rule is 8 to 72 characters with a letter and a number.',
  body: { name: 'Weak Test', email: 'weak.test@example.com', password: 'abc' },
});
add('Negative tests', 'No token', 'GET', 'reports', {
  auth: false,
  status: 401,
  access: 'Public',
  note: 'A protected route without a token.',
});
add('Negative tests', 'Unknown route', 'GET', 'nothing-here', {
  auth: false,
  status: 404,
  access: 'Public',
  note: 'An address that does not exist.',
});
add('Negative tests', 'Report that does not exist', 'GET', 'reports/abc', {
  status: 404,
  access: 'Patient, admin',
  note: 'Log in as a patient first. An invalid id returns 404.',
});

add('Cleanup', 'Delete a family profile', 'DELETE', 'profiles/{{familyProfileId}}', {
  status: 200,
  access: 'Owner',
  note: 'Deletes the family profile and its reports.',
});
add('Cleanup', 'Delete a report', 'DELETE', 'reports/{{reportId}}', {
  status: 200,
  access: 'Owner',
  note: 'Deletes the report, its values, its shares and its stored file.',
});

add('Daily log', 'Add a normal daily entry', 'POST', 'daily-logs', {
  status: 201,
  access: 'Patient, admin',
  note: 'Log in as a patient first. Saves the entry id in the dailyLogId variable. Flags appear only for a profile that has a birth year and is 18 or older.',
  body: {
    profileId: '{{profileId}}',
    systolic: 118,
    diastolic: 76,
    pulse: 72,
    sugar: 5.2,
    sugarContext: 'fasting',
    weightKg: 68.5,
    temperatureC: 36.8,
    note: 'Postman test, normal values',
  },
  save: [
    "if (data.log) { pm.collectionVariables.set('dailyLogId', data.log.id); }",
  ],

  check: [
    "pm.test('Nothing is urgent', function () {",
    '  const flags = pm.response.json().log.flags;',
    '  if (flags) {',
    '    pm.expect(flags.urgent).to.eql(false);',
    '  }',
    '});',
  ],

});
add('Daily log', 'Add an urgent daily entry', 'POST', 'daily-logs', {
  status: 201,
  access: 'Patient, admin',
  note: 'Saves the entry id in the urgentLogId variable. When flags are available, the urgency message is returned.',
  body: {
    profileId: '{{profileId}}',
    systolic: 185,
    diastolic: 110,
    sugar: 2.5,
    sugarContext: 'random',
    note: 'Postman test, urgent values',
  },
  save: [
    "if (data.log) { pm.collectionVariables.set('urgentLogId', data.log.id); }",
  ],
  
check: [
    "pm.test('Urgent values raise the urgency message unless the profile is under 18', function () {",
    '  const body = pm.response.json();',
    '  if (body.log.flags) {',
    '    pm.expect(body.log.flags.urgent).to.eql(true);',
    "    pm.expect(body.log.urgencyMessage).to.be.an('object');",
    '  } else {',
    '    pm.expect(body.log.urgencyMessage).to.eql(null);',
    '  }',
    '});',
  ],

});
add('Daily log', 'List daily entries', 'GET', 'daily-logs', {
  status: 200,
  access: 'Patient, admin',
  note: 'Lists the entries of one profile, newest first.',
  query: [['profileId', '{{profileId}}']],
  check: [
    "pm.test('The entries are listed', function () {",
    "  pm.expect(pm.response.json().logs).to.be.an('array').that.is.not.empty;",
    '});',
  ],
});

add('Negative tests', 'Empty daily entry', 'POST', 'daily-logs', {
  status: 400,
  access: 'Patient, admin',
  note: 'Log in as a patient first. An entry with no measurement is rejected.',
  body: { profileId: '{{profileId}}' },
});
add('Negative tests', 'Daily entry for a profile that is not mine', 'POST', 'daily-logs', {
  status: 404,
  access: 'Patient, admin',
  note: 'Log in as a patient first. A profile of someone else, or one that does not exist, returns 404.',
  body: { profileId: 999999, pulse: 70 },
});

add('Cleanup', 'Delete the normal daily entry', 'DELETE', 'daily-logs/{{dailyLogId}}', {
  status: 200,
  access: 'Owner',
  note: 'Deletes the entry saved by the first daily log request.',
});
add('Cleanup', 'Delete the urgent daily entry', 'DELETE', 'daily-logs/{{urgentLogId}}', {
  status: 200,
  access: 'Owner',
  note: 'Deletes the entry saved by the second daily log request.',
});

const changedPassword = 'Changed54321';

add('Account', 'Log in as a patient for the account tests', 'POST', 'auth/login', {
  auth: false,
  status: 200,
  access: 'Public',
  note: 'Run the Authentication folder first, so that the patient exists. Saves the token. Run the whole Account folder in order and in one go, because it changes the password of the test patient and then changes it back.',
  body: patient,
  save: ["if (data.token) { pm.collectionVariables.set('token', data.token); }"],
});
add('Account', 'Change the name', 'PUT', 'auth/me', {
  status: 200,
  access: 'Any logged in user',
  note: 'Changes the name of the account. The name of the own health profile changes with it.',
  body: { name: 'Test Patient Renamed' },
  check: [
    "pm.test('The new name is returned', function () {",
    "  pm.expect(pm.response.json().user.name).to.eql('Test Patient Renamed');",
    '});',
  ],
});
add('Account', 'Change the name back', 'PUT', 'auth/me', {
  status: 200,
  access: 'Any logged in user',
  note: 'Puts the original name back.',
  body: { name: 'Test Patient' },
});
add('Account', 'Empty name', 'PUT', 'auth/me', {
  status: 400,
  access: 'Any logged in user',
  note: 'A name with only spaces is rejected.',
  body: { name: '   ' },
});
add('Account', 'Wrong current password', 'PUT', 'auth/password', {
  status: 400,
  access: 'Any logged in user',
  note: 'The answer is 400 and not 401 on purpose, because the website logs the user out on a 401. Wrong attempts count towards the account lock.',
  body: { currentPassword: 'Wrong12345', newPassword: changedPassword },
});
add('Account', 'Weak new password', 'PUT', 'auth/password', {
  status: 400,
  access: 'Any logged in user',
  note: 'The new password rule is 8 to 72 characters with a letter and a number.',
  body: { currentPassword: patient.password, newPassword: 'abc' },
});
add('Account', 'Change the password', 'PUT', 'auth/password', {
  status: 200,
  access: 'Any logged in user',
  note: 'Returns a new token and saves it. Every earlier token stops working at once.',
  body: { currentPassword: patient.password, newPassword: changedPassword },
  save: ["if (data.token) { pm.collectionVariables.set('token', data.token); }"],
});
add('Account', 'Change the password back', 'PUT', 'auth/password', {
  status: 200,
  access: 'Any logged in user',
  note: 'Puts the original password back and saves the new token. If a run stops before this request, run it by hand or log in with the changed password.',
  body: { currentPassword: changedPassword, newPassword: patient.password },
  save: ["if (data.token) { pm.collectionVariables.set('token', data.token); }"],
});
add('Account', 'Log out everywhere', 'POST', 'auth/logout-all', {
  status: 200,
  access: 'Any logged in user',
  note: 'Ends every session of the account, including this one. Keep this request last.',
});
add('Account', 'Session after logging out everywhere', 'GET', 'auth/me', {
  status: 401,
  access: 'Any logged in user',
  note: 'The token that was valid a moment ago is refused.',
});

const buildItem = (def) => {
  const url = {
    raw: `{{baseUrl}}/${def.route}`,
    host: ['{{baseUrl}}'],
    path: def.route.split('/'),
  };

  if (def.query) {
    url.raw += `?${def.query.map(([key, value]) => `${key}=${value}`).join('&')}`;
    url.query = def.query.map(([key, value]) => ({ key, value }));
  }

  const request = {
    method: def.method,
    header: [],
    url,
    description: `Access: ${def.access}. ${def.note} Expected status: ${def.status}.`,
  };

  if (def.auth === false) {
    request.auth = { type: 'noauth' };
  }

  if (def.body) {
    request.header.push({ key: 'Content-Type', value: 'application/json' });
    request.body = {
      mode: 'raw',
      raw: JSON.stringify(def.body, null, 2),
      options: { raw: { language: 'json' } },
    };
  }

  if (def.form) {
    request.body = { mode: 'formdata', formdata: def.form };
  }

  const exec = [
    `pm.test('Status is ${def.status}', function () {`,
    `  pm.response.to.have.status(${def.status});`,
    '});',
  ];

  if (def.save) {
    exec.push('const data = pm.response.json();');
    def.save.forEach((line) => exec.push(line));
  }

  if (def.check) {
    def.check.forEach((line) => exec.push(line));
  }

  return {
    name: def.name,
    event: [{ listen: 'test', script: { type: 'text/javascript', exec } }],
    request,
  };
};

const collection = {
  info: {
    name: 'CSE4104-7B-T06 Health Assistant API',
    description:
      'REST API of Health Assistant. Set baseUrl, then run the requests of a folder in order. Run the login request of a role before the requests of that role. Every request has a status test.',
    schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
  },
  auth: {
    type: 'bearer',
    bearer: [{ key: 'token', value: '{{token}}', type: 'string' }],
  },
  variable: [
    { key: 'baseUrl', value: 'http://localhost:5000/api' },
    { key: 'token', value: '' },
    { key: 'profileId', value: '' },
    { key: 'familyProfileId', value: '' },
    { key: 'reportId', value: '' },
    { key: 'valueId', value: '' },
    { key: 'doctorId', value: '' },
    { key: 'shareId', value: '' },
    { key: 'consultationId', value: '' },
    { key: 'testKey', value: 'hemoglobin' },
    { key: 'dailyLogId', value: '' },
    { key: 'urgentLogId', value: '' },
  ],
  item: groups.map((group) => ({
    name: group,
    item: defs.filter((def) => def.group === group).map(buildItem),
  })),
};

const outFile = path.join(__dirname, 'CSE4104-7B-T06_APICollection.json');
fs.writeFileSync(outFile, JSON.stringify(collection, null, 2));
console.log('Written', outFile);
console.log('Requests:', defs.length);