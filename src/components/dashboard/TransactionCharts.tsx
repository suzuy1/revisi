'use client';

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
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart";
import { Bar, BarChart, CartesianGrid, XAxis, Pie, PieChart, ResponsiveContainer, Cell } from "recharts";

interface TransactionChartsProps {
  totalIncome: number;
  totalExpense: number;
  expenseByCategory: { name: string; value: number }[];
  chartConfig: any;
  pieChartConfig: any;
}

export function TransactionCharts({
  totalIncome,
  totalExpense,
  expenseByCategory,
  chartConfig,
  pieChartConfig,
}: TransactionChartsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
      <Card className="lg:col-span-3 shadow-lg">
        <CardHeader>
          <CardTitle>Pemasukan vs. Pengeluaran</CardTitle>
          <CardDescription>Ringkasan aktivitas keuangan Anda.</CardDescription>
        </CardHeader>
        <CardContent className="pl-2">
          <ChartContainer config={chartConfig} className="min-h-[200px] w-full sm:min-h-[250px]">
            <BarChart accessibilityLayer data={[{ name: "Ringkasan", income: totalIncome, expense: totalExpense }]}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="name" tickLine={false} tickMargin={10} axisLine={false} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <ChartLegend content={<ChartLegendContent />} />
              <Bar dataKey="income" fill="var(--color-income)" radius={8} />
              <Bar dataKey="expense" fill="var(--color-expense)" radius={8} />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>
      <Card className="lg:col-span-2 shadow-lg">
        <CardHeader>
          <CardTitle>Pengeluaran per Kategori</CardTitle>
          <CardDescription>Bagaimana Anda membelanjakan uang Anda.</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={pieChartConfig} className="mx-auto aspect-square min-h-[200px] sm:min-h-[250px]">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <ChartTooltip content={<ChartTooltipContent nameKey="value" hideLabel />} />
                <Pie data={expenseByCategory} dataKey="value" nameKey="name" innerRadius={50} strokeWidth={5}>
                  {expenseByCategory.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={pieChartConfig[entry.name]?.color} />
                  ))}
                </Pie>
                <ChartLegend content={<ChartLegendContent nameKey="name" />} />
              </PieChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );
}
