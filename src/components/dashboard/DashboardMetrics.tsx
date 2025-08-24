'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CircleDollarSign, Landmark, Receipt, Pencil } from 'lucide-react';

interface DashboardMetricsProps {
  balance: number;
  totalIncome: number;
  totalExpense: number;
}

export function DashboardMetrics({
  balance,
  totalIncome,
  totalExpense,
}: DashboardMetricsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <Card className="shadow-lg hover:shadow-primary/20 transition-shadow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Saldo</CardTitle>
          <CircleDollarSign className="h-4 w-4 text-primary" />
        </CardHeader>
        <CardContent>
          <div className="text-xl sm:text-2xl font-bold">Rp{balance.toLocaleString()}</div>
          <p className="text-xs text-muted-foreground">Saldo tersedia Anda saat ini</p>
        </CardContent>
      </Card>
      <Card className="shadow-lg hover:shadow-primary/20 transition-shadow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Pemasukan</CardTitle>
          <Landmark className="h-4 w-4 text-primary" />
        </CardHeader>
        <CardContent>
          <div className="text-xl sm:text-2xl font-bold text-primary">Rp{totalIncome.toLocaleString()}</div>
          <p className="text-xs text-muted-foreground">Total pemasukan periode ini</p>
        </CardContent>
      </Card>
      <Card className="shadow-lg hover:shadow-destructive/20 transition-shadow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Pengeluaran</CardTitle>
          <Receipt className="h-4 w-4 text-primary" />
        </CardHeader>
        <CardContent>
          <div className="text-xl sm:text-2xl font-bold text-destructive">Rp{totalExpense.toLocaleString()}</div>
          <p className="text-xs text-muted-foreground">Total pengeluaran periode ini</p>
        </CardContent>
      </Card>
    </div>
  );
}
