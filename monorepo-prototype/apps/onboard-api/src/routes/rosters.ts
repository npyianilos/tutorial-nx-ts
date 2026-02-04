import { Router } from 'express';
import { rosters } from '../data/mockData';

export const rostersRouter = Router();

rostersRouter.get('/', (_req, res) => {
  res.json({ data: rosters });
});

rostersRouter.get('/:id', (req, res) => {
  const roster = rosters.find((r) => r.id === req.params.id);
  if (!roster) {
    res.status(404).json({ error: 'Roster not found' });
    return;
  }
  res.json({ data: roster });
});

rostersRouter.post('/', (req, res) => {
  const newRoster = { id: `roster-${Date.now()}`, ...req.body, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  rosters.push(newRoster);
  res.status(201).json({ data: newRoster });
});

rostersRouter.put('/:id', (req, res) => {
  const index = rosters.findIndex((r) => r.id === req.params.id);
  if (index === -1) {
    res.status(404).json({ error: 'Roster not found' });
    return;
  }
  rosters[index] = { ...rosters[index], ...req.body, updatedAt: new Date().toISOString() };
  res.json({ data: rosters[index] });
});

rostersRouter.delete('/:id', (req, res) => {
  const index = rosters.findIndex((r) => r.id === req.params.id);
  if (index === -1) {
    res.status(404).json({ error: 'Roster not found' });
    return;
  }
  rosters.splice(index, 1);
  res.status(204).send();
});
