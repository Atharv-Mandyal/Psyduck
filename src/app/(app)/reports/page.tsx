'use client';

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartConfig,
} from '@/components/ui/chart';

const chartData = [
  { month: 'January', score: 75 },
  { month: 'February', score: 78 },
  { month: 'March', score: 85 },
  { month: 'April', score: 82 },
  { month: 'May', score: 88 },
  { month: 'June', score: 92 },
];

const chartConfig = {
  score: {
    label: 'Well-being Score',
    color: 'hsl(var(--primary))',
  },
} satisfies ChartConfig;

export default function ReportsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">Your Progress</h1>
        <p className="text-muted-foreground">
          Track your well-being journey over time.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Monthly Well-being Score</CardTitle>
          <CardDescription>January - June 2024</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="h-[300px] w-full">
            <BarChart accessibilityLayer data={chartData}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="month"
                tickLine={false}
                tickMargin={10}
                axisLine={false}
                tickFormatter={(value) => value.slice(0, 3)}
              />
              <YAxis />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent indicator="dot" />}
              />
              <Bar dataKey="score" fill="var(--color-score)" radius={8} />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
            <CardTitle>Summary & Recommendations</CardTitle>
            <CardDescription>Insights from your recent progress.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div>
                <h3 className="font-semibold">Positive Trend</h3>
                <p className="text-muted-foreground">Your well-being score has shown a consistent upward trend over the past six months. Your highest score was in June, which is a great sign of progress!</p>
            </div>
             <div>
                <h3 className="font-semibold">Recommendation</h3>
                <p className="text-muted-foreground">Consider exploring new mindfulness exercises in the <span className="text-primary font-semibold">Community Hub</span> to maintain this positive momentum. Engaging with others can also provide new perspectives and support.</p>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
