import { Box, Card, CardContent, Stack, Typography } from '@mui/material';
import { BarChart, LineChart, PieChart } from '@mui/x-charts';
interface DerivedTask {
  id: string;
  title?: string;
  priority?: 'High' | 'Medium' | 'Low' | string;
  status?: 'Todo' | 'In Progress' | 'Done' | string;
  revenue: number;
  roi?: number | null;
  [key: string]: any;
}
type Task = {
  id: string;
  title?: string;
  priority?: 'High' | 'Medium' | 'Low' | string;
  status?: 'Todo' | 'In Progress' | 'Done' | string;
  revenue?: number;
  roi?: number | null;
  createdAt?: string | Date;
  completedAt?: string | Date;
  [key: string]: any;
};

function getWeekLabel(d: Date) {
  const year = d.getFullYear();
  const oneJan = new Date(year, 0, 1);
  const days = Math.floor((d.getTime() - oneJan.getTime()) / (24 * 60 * 60 * 1000));
  const week = Math.ceil((d.getDay() + 1 + days) / 7);
  return `${year}-W${week}`;
}

export function computeFunnel(tasks: Task[]) {
  const result = { todo: 0, inProgress: 0, done: 0 };
  for (const t of tasks) {
    const s = t.status;
    if (s === 'Done') result.done++;
    else if (s === 'In Progress') result.inProgress++;
    else result.todo++;
  }
  return result;
}

export function computeThroughputByWeek(tasks: Task[]) {
  const map = new Map<string, { week: string; count: number; revenue: number }>();
  for (const t of tasks) {
    if (t.status !== 'Done') continue;
    const date = t.completedAt ? new Date(t.completedAt) : new Date(t.createdAt || Date.now());
    const week = getWeekLabel(date);
    const entry = map.get(week) || { week, count: 0, revenue: 0 };
    entry.count += 1;
    entry.revenue += Number(t.revenue || 0);
    map.set(week, entry);
  }
  const arr = Array.from(map.values()).sort((a, b) => a.week.localeCompare(b.week));
  return arr;
}

export function computeWeightedPipeline(tasks: Task[]) {
  let sum = 0;
  for (const t of tasks) {
    const revenue = Number(t.revenue || 0);
    const multiplier = typeof t.roi === 'number' ? t.roi : 1;
    sum += revenue * multiplier;
  }
  return sum;
}

export function computeForecast(data: { week: string; revenue: number }[], weeks: number) {
  if (!data || data.length === 0) {
    return Array.from({ length: weeks }, (_, i) => ({ week: `Week ${i + 1}`, revenue: 0 }));
  }
  const avg = data.reduce((s, d) => s + (d.revenue || 0), 0) / data.length;
  return Array.from({ length: weeks }, (_, i) => ({ week: `Week ${i + 1}`, revenue: avg }));
}

export function computeVelocityByPriority(tasks: Task[]) {
  const buckets: Record<string, { totalDays: number; count: number }> = {
    High: { totalDays: 0, count: 0 },
    Medium: { totalDays: 0, count: 0 },
    Low: { totalDays: 0, count: 0 },
  };
  for (const t of tasks) {
    if (!t.completedAt || !t.createdAt) continue;
    const start = new Date(t.createdAt);
    const end = new Date(t.completedAt);
    const days = Math.max(0, (end.getTime() - start.getTime()) / (24 * 60 * 60 * 1000));
    const p = (t.priority as string) || 'Low';
    const key = p === 'High' || p === 'Medium' ? p : 'Low';
    buckets[key].totalDays += days;
    buckets[key].count += 1;
  }
  return {
    High: { avgDays: buckets.High.count ? buckets.High.totalDays / buckets.High.count : 0 },
    Medium: { avgDays: buckets.Medium.count ? buckets.Medium.totalDays / buckets.Medium.count : 0 },
    Low: { avgDays: buckets.Low.count ? buckets.Low.totalDays / buckets.Low.count : 0 },
  };
}

interface Props {
  tasks: DerivedTask[];
}

export default function AnalyticsDashboard({ tasks }: Props) {
  const baseTasks = tasks as unknown as Task[];
  const funnel = computeFunnel(baseTasks);
  const weekly = computeThroughputByWeek(baseTasks);
  const weightedPipeline = computeWeightedPipeline(baseTasks);
  const forecast = computeForecast(weekly.map(w => ({ week: w.week, revenue: w.revenue })), 4);
  const velocity = computeVelocityByPriority(baseTasks);

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" fontWeight={700} gutterBottom>Analytics</Typography>
        <Stack spacing={3}>
          <Box>
            <Typography variant="body2" color="text.secondary">Funnel</Typography>
            <BarChart
              height={240}
              xAxis={[{ scaleType: 'band', data: ['Todo', 'In Progress', 'Done'] }]}
              series={[{ data: [funnel.todo, funnel.inProgress, funnel.done], color: '#4F6BED' }]}
            />
          </Box>
          <Box>
            <Typography variant="body2" color="text.secondary">Throughput (weekly completed)</Typography>
            <LineChart
              height={240}
              xAxis={[{ scaleType: 'band', data: weekly.map(w => w.week) }]}
              series={[{ data: weekly.map(w => w.count), color: '#22A699' }]}
            />
          </Box>
          <Box>
            <Typography variant="body2" color="text.secondary">Weighted Pipeline</Typography>
            <PieChart height={240} series={[{ data: [
              { id: 0, label: 'Weighted Revenue', value: weightedPipeline },
            ] }]} />
          </Box>
          <Box>
            <Typography variant="body2" color="text.secondary">Forecast (next 4 weeks)</Typography>
            <LineChart
              height={240}
              xAxis={[{ scaleType: 'band', data: forecast.map(f => f.week) }]}
              series={[{ data: forecast.map(f => f.revenue), color: '#F59E0B' }]}
            />
          </Box>
          <Box>
            <Typography variant="body2" color="text.secondary">Velocity by Priority (avg days)</Typography>
            <BarChart
              height={240}
              xAxis={[{ scaleType: 'band', data: ['High', 'Medium', 'Low'] }]}
              series={[{ data: [velocity.High.avgDays, velocity.Medium.avgDays, velocity.Low.avgDays], color: '#8B5CF6' }]}
            />
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}