import { Router } from 'express';
import Subject from '../models/Subject.js';
import StudySession from '../models/StudySession.js';
import auth from '../middleware/auth.js';

const router = Router();
router.use(auth);

router.get('/', async (req, res) => res.json(await Subject.find({ user: req.userId }).sort('name')));
router.post('/', async (req, res) => {
  try {
    const subject = await Subject.create({ ...req.body, user: req.userId });
    res.status(201).json(subject);
  } catch (err) {
    res.status(err.code === 11000 ? 409 : 400).json({ message: err.code === 11000 ? 'Subject already exists.' : 'Invalid subject details.' });
  }
});
router.put('/:id', async (req, res) => {
  const subject = await Subject.findOneAndUpdate({ _id: req.params.id, user: req.userId },
    { name: req.body.name, color: req.body.color, weeklyGoal: req.body.weeklyGoal },
    { new: true, runValidators: true });
  if (!subject) return res.status(404).json({ message: 'Subject not found.' });
  res.json(subject);
});
router.delete('/:id', async (req, res) => {
  const subject = await Subject.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!subject) return res.status(404).json({ message: 'Subject not found.' });
  await StudySession.deleteMany({ subject: subject._id, user: req.userId });
  res.json({ message: 'Subject and its sessions deleted.' });
});
export default router;
