
'use client';

import { useState, useMemo, useTransition, useRef, useEffect } from 'react';
import type { FormEvent } from 'react';
import { handleTransaction } from '@/lib/actions';
import type { Transaction } from '@/lib/types';
import { supabase } from '@/lib/supabaseClient';
import { useToast } from '@/hooks/use-toast';
import { getCategoryIcon, exportToCsv } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Bot } from 'lucide-react';
import { Logo } from '@/components/logo';
import { DashboardMetrics } from '@/components/dashboard/DashboardMetrics';
import { TransactionCharts } from '@/components/dashboard/TransactionCharts';
import { TransactionHistory } from '@/components/dashboard/TransactionHistory';
import { TransactionInput } from '@/components/dashboard/TransactionInput';


export default function Home() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const [isClient, setIsClient] = useState(false);
  const [newBalance, setNewBalance] = useState(0);
  const [showAllTransactions, setShowAllTransactions] = useState(false);
  const [transactionToEdit, setTransactionToEdit] = useState<Transaction | null>(null);
  const [transactionToDelete, setTransactionToDelete] = useState<string | null>(null);

  const { totalIncome, totalExpense } = useMemo(() => {
    const income = transactions
      .filter((t) => t.type === 'income')
      .reduce((acc, t) => acc + t.amount, 0);
    const expense = transactions
      .filter((t) => t.type === 'expense')
      .reduce((acc, t) => acc + t.amount, 0);
    return { totalIncome: income, totalExpense: expense };
  }, [transactions]);

  const balance = useMemo(() => {
    return totalIncome - totalExpense;
  }, [totalIncome, totalExpense]);
  
  useEffect(() => {
    setIsClient(true);
    setNewBalance(balance);
  }, [balance]);

  useEffect(() => {
    const fetchData = async () => {
      // Fetch transactions
      const { data: transactionsData, error: transactionsError } = await supabase
        .from('transactions')
        .select('*')
        .order('created_at', { ascending: false });

      if (transactionsError) {
        console.error('Error fetching transactions:', transactionsError);
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Gagal mengambil data transaksi.',
        });
      } else {
        setTransactions(transactionsData as Transaction[]);
      }

    };

    fetchData();
  }, [toast]);
  
  const expenseByCategory = useMemo(() => {
    const categoryMap: { [key: string]: number } = {};
    transactions
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        if (!categoryMap[t.category]) {
          categoryMap[t.category] = 0;
        }
        categoryMap[t.category] += t.amount;
      });
    return Object.entries(categoryMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [transactions]);
  
  const chartConfig = {
    expense: { label: "Pengeluaran", color: "hsl(var(--destructive))" },
    income: { label: "Pemasukan", color: "hsl(var(--primary))" },
  }

  const pieChartConfig = useMemo(() => {
    const config: any = {};
    expenseByCategory.forEach((cat, index) => {
      config[cat.name] = {
        label: cat.name,
        color: `hsl(var(--chart-${(index % 5) + 1}))`
      }
    });
    return config;
  }, [expenseByCategory]);


  async function formAction(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const userInput = formData.get('userInput') as string;

    if (!userInput.trim()) return;

    startTransition(async () => {
      const { data, error } = await handleTransaction(formData);
      if (error) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: error,
        });
      } else if (data) {
        const newTransaction: Transaction = {
          id: new Date().getTime().toString(),
          date: new Date().toISOString(),
          description: data.description,
          amount: data.amount,
          type: data.transactionType,
          category: data.category,
        };
        // Optimistic UI update
        const optimisticTransaction: Transaction = {
          id: `temp-${new Date().getTime()}`,
          created_at: new Date().toISOString(),
          description: data.description,
          amount: data.amount,
          type: data.transactionType,
          category: data.category,
        };
        setTransactions((prev) => [optimisticTransaction, ...prev]);
        
        toast({
          title: 'Transaksi Ditambahkan',
          description: `${data.description} sebesar Rp${data.amount.toLocaleString()} telah dicatat.`,
        });
        formRef.current?.reset();
      }
    });
  }

  const handleDeleteTransaction = async () => {
    if (!transactionToDelete) return;

    // Optimistic UI update
    const originalTransactions = transactions;
    setTransactions(transactions.filter(t => t.id !== transactionToDelete));

    const { error } = await supabase
      .from('transactions')
      .delete()
      .match({ id: transactionToDelete });

    if (error) {
      console.error('Error deleting transaction:', error);
      setTransactions(originalTransactions); // Rollback on error
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Gagal menghapus transaksi.',
      });
    } else {
      toast({
        title: 'Transaksi Dihapus',
        description: 'Transaksi telah berhasil dihapus.',
      });
    }
    setTransactionToDelete(null);
  };
  
  const handleEditFormSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!transactionToEdit) return;

    const formData = new FormData(event.currentTarget);
    const updatedTransactionData = {
      description: formData.get('description') as string,
      amount: Number(formData.get('amount')),
      category: formData.get('category') as string,
      type: formData.get('type') as 'income' | 'expense',
    };

    startTransition(async () => {
      // Optimistic UI update
      const originalTransactions = transactions;
      setTransactions(transactions.map(t => t.id === transactionToEdit.id ? { ...t, ...updatedTransactionData } : t));
      setTransactionToEdit(null);

      const { error } = await supabase
        .from('transactions')
        .update(updatedTransactionData)
        .match({ id: transactionToEdit.id });

      if (error) {
        console.error('Error updating transaction:', error);
        setTransactions(originalTransactions); // Rollback on error
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Gagal memperbarui transaksi.',
        });
      } else {
        toast({
          title: 'Transaksi Diperbarui',
          description: 'Transaksi telah berhasil diperbarui.',
        });
      }
    });
  };

  if (!isClient) {
    return null;
  }

  return (
    <div className="flex flex-col min-h-screen w-full bg-background font-body">
      <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b bg-background px-4 md:px-6">
        <Logo />
        <Button variant="ghost" size="icon">
          <Bot className="h-6 w-6" />
          <span className="sr-only">Asisten AI</span>
        </Button>
      </header>
      
      <main className="flex-1 overflow-y-auto p-2 sm:p-4 md:p-6 space-y-6 pb-24">
        <DashboardMetrics
          balance={balance}
          totalIncome={totalIncome}
          totalExpense={totalExpense}
        />
        
        <TransactionCharts
          totalIncome={totalIncome}
          totalExpense={totalExpense}
          expenseByCategory={expenseByCategory}
          chartConfig={chartConfig}
          pieChartConfig={pieChartConfig}
        />

        <TransactionHistory
          transactions={transactions}
          showAllTransactions={showAllTransactions}
          transactionToEdit={transactionToEdit}
          transactionToDelete={transactionToDelete}
          setShowAllTransactions={setShowAllTransactions}
          setTransactionToEdit={setTransactionToEdit}
          setTransactionToDelete={setTransactionToDelete}
          handleDeleteTransaction={handleDeleteTransaction}
          handleEditFormSubmit={handleEditFormSubmit}
          isPending={isPending}
        />
      </main>

      <TransactionInput formAction={formAction} isPending={isPending} />
    </div>
  );
}
