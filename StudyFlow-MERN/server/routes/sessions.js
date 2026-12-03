import { Router } from 'express';
import StudySession from '../models/StudySession.js';
import Subject from '../models/Subject.js';
import auth from '../middleware/auth.js';

const router = Router();
router.use(auth);

router.get('/', async (req, res) => {
  const filter = { user: req.userId };
  if (req.query.from || req.query.to) {
    filter.date = {};
    if (req.query.from) filter.date.$gte = req.query.from;
    if (req.query.to) filter.date.$lte = req.query.to;
  }
  if (req.query.subject) filter.subject = req.query.subject;
  const sessions = await StudySession.find(filter).populate('subject', 'name color').sort({ date: 1, startTime: 1 });
  res.json(sessions);
});

router.post('/', async (req, res) => {
  try {
    const { subject, title, date, startTime, endTime } = req.body;
    if (!subject || !title?.trim() || !date || !startTime || !endTime || endTime <= startTime)
      return res.status(400).json({ message: 'Complete all required fields and choose a valid time range.' });
    const owned = await Subject.findOne({ _id: subject, user: req.userId });
    if (!owned) return res.status(400).json({ message: 'Choose one of your subjects.' });
    const session = await StudySession.create({ ...req.body, user: req.userId });
    res.status(201).json(await session.populate('subject', 'name color'));
  } catch { res.status(400).json({ message: 'Could not create study session.' }); }
});

router.put('/:id', async (req, res) => {
  try {
    if (req.body.subject) {
      const owned = await Subject.findOne({ _id: req.body.subject, user: req.userId });
      if (!owned) return res.status(400).json({ message: 'Choose one of your subjects.' });
    }
    if (req.body.startTime && req.body.endTime && req.body.endTime <= req.body.startTime)
      return res.status(400).json({ message: 'End time must be after start time.' });
    const allowed = ['subject', 'title', 'date', 'startTime', 'endTime', 'notes', 'completed'];
    const updates = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
    const session = await StudySession.findOneAndUpdate(
      { _id: req.params.id, user: req.userId }, updates, { new: true, runValidators: true }
    ).populate('subject', 'name color');
    if (!session) return res.status(404).json({ message: 'Session not found.' });
    res.json(session);
  } catch { res.status(400).json({ message: 'Could not update study session.' }); }
});

router.patch('/:id/complete', async (req, res) => {
  const session = await StudySession.findOne({ _id: req.params.id, user: req.userId });
  if (!session) return res.status(404).json({ message: 'Session not found.' });
  session.completed = !session.completed;
  await session.save();
  res.json(await session.populate('subject', 'name color'));
});

router.delete('/:id', async (req, res) => {
  const session = await StudySession.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!session) return res.status(404).json({ message: 'Session not found.' });
  res.json({ message: 'Session deleted.' });
});
export default router;
