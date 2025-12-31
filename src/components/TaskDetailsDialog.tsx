import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Divider, Stack, TextField, Typography } from '@mui/material';

import { useEffect, useState } from 'react';

interface DerivedTask {
  id: string;
  title?: string;
  priority?: 'High' | 'Medium' | 'Low' | string;
  status?: 'Todo' | 'In Progress' | 'Done' | string;
  revenue: number;
  roi?: number | null;
  [key: string]: any;
}

function daysBetween(a: string | number | Date, b: string | number | Date) {
  const d1 = new Date(a);
  const d2 = new Date(b);
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.round(Math.abs(d2.getTime() - d1.getTime()) / msPerDay);
}

interface Props {
  open: boolean;
  task: DerivedTask | null;
  onClose: () => void;
  onSave: (id: string, patch: Partial<DerivedTask>) => void;
}

export default function TaskDetailsDialog({ open, task, onClose, onSave }: Props) {
  const [revenue, setRevenue] = useState<number | ''>('');
  const [timeTaken, setTimeTaken] = useState<number | ''>('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!open || !task) return;
    setRevenue(task.revenue);
    setTimeTaken(task.timeTaken);
    setNotes(task.notes ?? '');
  }, [open, task]);

  if (!task) return null;

  const handleSave = () => {
    onSave(task.id, {
      revenue: typeof revenue === 'number' ? revenue : task.revenue,
      timeTaken: typeof timeTaken === 'number' && timeTaken > 0 ? timeTaken : task.timeTaken,
      notes: notes.trim() || undefined,
    });
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Task Details</DialogTitle>
      <DialogContent>
        <Stack spacing={2} mt={1}>
          <Typography variant="h6" fontWeight={700}>{task.title}</Typography>
          <Divider />
          <Typography variant="body2" color="text.secondary">
            Created: {new Date(task.createdAt).toLocaleString()} {task.completedAt ? `• Completed: ${new Date(task.completedAt).toLocaleString()} • Cycle: ${daysBetween(task.createdAt, task.completedAt)}d` : ''}
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField label="Revenue" type="number" value={revenue} onChange={e => setRevenue(e.target.value === '' ? '' : Number(e.target.value))} fullWidth />
            <TextField label="Time Taken (h)" type="number" value={timeTaken} onChange={e => setTimeTaken(e.target.value === '' ? '' : Number(e.target.value))} fullWidth />
          </Stack>
          <TextField label="Notes" value={notes} onChange={e => setNotes(e.target.value)} multiline minRows={3} />
          <Typography variant="body2" color="text.secondary">Priority: {task.priority} • Status: {task.status}</Typography>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
        <Button variant="contained" onClick={handleSave}>Save</Button>
      </DialogActions>
    </Dialog>
  );
}