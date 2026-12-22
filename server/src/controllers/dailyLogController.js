const profileModel = require('../models/profileModel');
const dailyLogModel = require('../models/dailyLogModel');
const { flagLog } = require('../services/dailyFlagService');
const { urgencyMessage } = require('../services/triageService');

const SUGAR_CONTEXTS = ['fasting', 'after_meal', 'random'];

const readId = (input) => {
  const id = Number(input);
  return Number.isInteger(id) && id > 0 ? id : null;
};

const toNumber = (input) =>
  input === null || input === undefined ? null : Number(input);

const readNumber = (input, min, max, whole) => {
  if (input === undefined || input === null) {
    return { empty: true };
  }

  if (typeof input !== 'number' && typeof input !== 'string') {
    return { invalid: true };
  }

  if (String(input).trim() === '') {
    return { empty: true };
  }

  const number = Number(input);

  if (!Number.isFinite(number) || number < min || number > max) {
    return { invalid: true };
  }

  if (whole && !Number.isInteger(number)) {
    return { invalid: true };
  }

  return { value: number };
};

const readDate = (input) => {
  const today = new Date().toISOString().slice(0, 10);
  const limit = new Date(Date.now() + 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);

  if (input === undefined || input === null || input === '') {
    return { value: today };
  }

  const text = String(input);

  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    return { error: 'Date must look like 2026-12-06' };
  }

  const parsed = new Date(`${text}T00:00:00Z`);

  if (
    Number.isNaN(parsed.getTime()) ||
    parsed.toISOString().slice(0, 10) !== text
  ) {
    return { error: 'This date does not exist' };
  }

  if (text > limit) {
    return { error: 'The date cannot be in the future' };
  }

  return { value: text };
};

const specs = [
  { key: 'systolic', min: 50, max: 300, whole: true, label: 'Systolic pressure' },
  { key: 'diastolic', min: 30, max: 200, whole: true, label: 'Diastolic pressure' },
  { key: 'pulse', min: 20, max: 250, whole: true, label: 'Pulse' },
  { key: 'sugar', min: 0.5, max: 60, whole: false, label: 'Blood sugar' },
  { key: 'weightKg', min: 1, max: 500, whole: false, label: 'Weight' },
  { key: 'temperatureC', min: 30, max: 45, whole: false, label: 'Temperature' },
];

const readLog = (body) => {
  const data = {};

  for (const spec of specs) {
    const result = readNumber(body[spec.key], spec.min, spec.max, spec.whole);

    if (result.invalid) {
      return { error: `${spec.label} is not a valid number` };
    }

    data[spec.key] = result.empty ? null : result.value;
  }

  const hasAny = specs.some((spec) => data[spec.key] !== null);

  if (!hasAny) {
    return { error: 'Enter at least one measurement' };
  }

  if ((data.systolic === null) !== (data.diastolic === null)) {
    return { error: 'Enter both blood pressure numbers' };
  }

  if (data.systolic !== null && data.systolic <= data.diastolic) {
    return { error: 'The upper blood pressure number must be larger' };
  }

  if (data.sugar !== null) {
    const context = body.sugarContext || 'random';

    if (!SUGAR_CONTEXTS.includes(context)) {
      return { error: 'Choose fasting, after meal or random for sugar' };
    }

    data.sugarContext = context;
  } else {
    data.sugarContext = null;
  }

  const date = readDate(body.logDate);

  if (date.error) {
    return { error: date.error };
  }

  data.logDate = date.value;

  const note = typeof body.note === 'string' ? body.note.trim() : '';

  if (note.length > 300) {
    return { error: 'The note can have at most 300 characters' };
  }

  data.note = note === '' ? null : note;

  return { data };
};

const flagMode = (profile) => {
  if (!profile.birth_year) {
    return 'urgent';
  }

  const age = new Date().getFullYear() - profile.birth_year;
  return age >= 18 ? 'full' : 'none';
};

const emptyFlags = {
  systolic: null,
  diastolic: null,
  pulse: null,
  sugar: null,
  temperature: null,
};

const formatLog = (row, mode) => {
  let flags = null;

  if (mode === 'full') {
    flags = flagLog(row);
  }

  if (mode === 'urgent') {
    flags = { ...emptyFlags, urgent: flagLog(row).urgent };
  }

  return {
    id: row.id,
    profileId: row.profile_id,
    logDate: row.log_date,
    systolic: row.systolic,
    diastolic: row.diastolic,
    pulse: row.pulse,
    sugar: toNumber(row.sugar),
    sugarContext: row.sugar_context,
    weightKg: toNumber(row.weight_kg),
    temperatureC: toNumber(row.temperature_c),
    note: row.note,
    flags,
    urgencyMessage: flags && flags.urgent ? urgencyMessage : null,
  };
};

const createLog = async (req, res, next) => {
  try {
    const profileId = readId(req.body.profileId);

    if (!profileId) {
      return res.status(400).json({ message: 'Choose a profile' });
    }

    const profile = await profileModel.findOwned(profileId, req.user.id);

    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }

    const parsed = readLog(req.body);

    if (parsed.error) {
      return res.status(400).json({ message: parsed.error });
    }

    const row = await dailyLogModel.create({
      userId: req.user.id,
      profileId,
      ...parsed.data,
    });

    const mode = flagMode(profile);

    res.status(201).json({
      flagsAvailable: mode === 'full',
      log: formatLog(row, mode),
    });
  } catch (error) {
    next(error);
  }
};

const listLogs = async (req, res, next) => {
  try {
    const profileId = readId(req.query.profileId);

    if (!profileId) {
      return res.status(400).json({ message: 'Choose a profile' });
    }

    const profile = await profileModel.findOwned(profileId, req.user.id);

    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }

    const asked = Number(req.query.limit);
    const limit =
      Number.isInteger(asked) && asked >= 1 && asked <= 200 ? asked : 60;

    const rows = await dailyLogModel.listByProfile(req.user.id, profileId, limit);
    const mode = flagMode(profile);

    res.json({
      flagsAvailable: mode === 'full',
      logs: rows.map((row) => formatLog(row, mode)),
    });
  } catch (error) {
    next(error);
  }
};

const removeLog = async (req, res, next) => {
  try {
    const id = readId(req.params.id);

    if (!id) {
      return res.status(404).json({ message: 'Entry not found' });
    }

    const removed = await dailyLogModel.removeOwned(id, req.user.id);

    if (!removed) {
      return res.status(404).json({ message: 'Entry not found' });
    }

    res.json({ message: 'Entry deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = { createLog, listLogs, removeLog };