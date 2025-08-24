'use client';

import type { FormEvent } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getCategoryIcon, exportToCsv } from '@/lib/utils';
import type { Transaction } from '@/lib/types';
import { ArrowDown, ArrowUp, Download, Edit, Trash2, Loader2 } from 'lucide-react';

interface TransactionHistoryProps {
  transactions: Transaction[];
  showAllTransactions: boolean;
  transactionToEdit: Transaction | null;
  transactionToDelete: string | null;
  setShowAllTransactions: (value: boolean) => void;
  setTransactionToEdit: (transaction: Transaction | null) => void;
  setTransactionToDelete: (id: string | null) => void;
  handleDeleteTransaction: () => void;
  handleEditFormSubmit: (event: FormEvent<HTMLFormElement>) => void;
  isPending: boolean;
}

export function TransactionHistory({
  transactions,
  showAllTransactions,
  transactionToEdit,
  transactionToDelete,
  setShowAllTransactions,
  setTransactionToEdit,
  setTransactionToDelete,
  handleDeleteTransaction,
  handleEditFormSubmit,
  isPending,
}: TransactionHistoryProps) {
  const displayedTransactions = showAllTransactions ? transactions : transactions.slice(0, 5);

  return (
    <Card className="shadow-lg">
      <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <CardTitle>Riwayat Transaksi</CardTitle>
          <CardDescription>Daftar terperinci dari semua transaksi Anda.</CardDescription>
        </div>
        <Button variant="outline" size="sm" onClick={() => exportToCsv(transactions, 'transaksi.csv')}>
          <Download className="mr-2 h-4 w-4" />
          Ekspor CSV
        </Button>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="hidden md:table-row">
                <TableHead>Deskripsi</TableHead>
                <TableHead>Kategori</TableHead>
                <TableHead className="text-right">Jumlah</TableHead>
                <TableHead>Tanggal & Waktu</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {displayedTransactions.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground py-12">
                    Belum ada transaksi.
                  </TableCell>
                </TableRow>
              )}
              {displayedTransactions.map((t) => {
                const Icon = getCategoryIcon(t.category);
                return (
                  <TableRow key={t.id} className="flex flex-col md:table-row mb-4 md:mb-0 border-b last:border-b-0 md:border-b">
                    <TableCell className="font-medium flex items-center gap-2 p-2 md:p-4">
                      <span className={`flex h-8 w-8 items-center justify-center rounded-full ${t.type === 'income' ? 'bg-primary/10 text-primary' : 'bg-destructive/10 text-destructive'}`}>
                        {t.type === 'income' ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />}
                      </span>
                      <div className="flex flex-col">
                        <span className="truncate">{t.description}</span>
                        <span className="text-xs text-muted-foreground md:hidden">
                          {new Date(t.created_at || t.date || '').toLocaleString('id-ID')}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="p-2 md:p-4">
                      <Badge variant="outline" className="flex items-center gap-1.5 w-fit">
                        <Icon className="h-3 w-3" />
                        {t.category}
                      </Badge>
                    </TableCell>
                    <TableCell className={`font-mono p-2 md:p-4 text-right ${t.type === 'income' ? 'text-primary' : 'text-destructive'}`}>
                      {t.type === 'income' ? '+' : '-'}Rp{t.amount.toLocaleString()}
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-muted-foreground p-2 md:p-4">
                      {new Date(t.created_at || t.date || '').toLocaleString('id-ID')}
                    </TableCell>
                    <TableCell className="p-2 md:p-4 md:text-right">
                      <div className="flex gap-2 justify-end">
                        <Dialog onOpenChange={(open) => !open && setTransactionToEdit(null)}>
                          <DialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setTransactionToEdit(t)}>
                              <Edit className="h-4 w-4" />
                              <span className="sr-only">Edit</span>
                            </Button>
                          </DialogTrigger>
                          {transactionToEdit && transactionToEdit.id === t.id && (
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Edit Transaksi</DialogTitle>
                                <DialogDescription>
                                  Perbarui detail transaksi Anda di bawah ini.
                                </DialogDescription>
                              </DialogHeader>
                              <form onSubmit={handleEditFormSubmit} className="grid gap-4 py-4">
                                <div className="grid grid-cols-4 items-center gap-4">
                                  <Label htmlFor="description" className="text-right">Deskripsi</Label>
                                  <Input id="description" name="description" defaultValue={transactionToEdit.description} className="col-span-3" required />
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                  <Label htmlFor="amount" className="text-right">Jumlah</Label>
                                  <Input id="amount" name="amount" type="number" defaultValue={transactionToEdit.amount} className="col-span-3" required />
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                  <Label htmlFor="category" className="text-right">Kategori</Label>
                                  <Select name="category" defaultValue={transactionToEdit.category}>
                                    <SelectTrigger className="col-span-3">
                                      <SelectValue placeholder="Pilih kategori" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="Makan & Minum">Makan & Minum</SelectItem>
                                      <SelectItem value="Transportasi">Transportasi</SelectItem>
                                      <SelectItem value="Belanja">Belanja</SelectItem>
                                      <SelectItem value="Hiburan">Hiburan</SelectItem>
                                      <SelectItem value="Kesehatan">Kesehatan</SelectItem>
                                      <SelectItem value="Pendidikan">Pendidikan</SelectItem>
                                      <SelectItem value="Keluarga">Keluarga</SelectItem>
                                      <SelectItem value="Hadiah">Hadiah</SelectItem>
                                      <SelectItem value="Lainnya">Lainnya</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                  <Label htmlFor="type" className="text-right">Tipe</Label>
                                  <Select name="type" defaultValue={transactionToEdit.type}>
                                    <SelectTrigger className="col-span-3">
                                      <SelectValue placeholder="Pilih tipe" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="expense">Pengeluaran</SelectItem>
                                      <SelectItem value="income">Pemasukan</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                                <DialogFooter>
                                  <DialogClose asChild>
                                    <Button type="button" variant="secondary" disabled={isPending}>Batal</Button>
                                  </DialogClose>
                                  <Button type="submit" disabled={isPending}>
                                    {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                                    Simpan Perubahan
                                  </Button>
                                </DialogFooter>
                              </form>
                            </DialogContent>
                          )}
                        </Dialog>
                        <AlertDialog onOpenChange={(open) => !open && setTransactionToDelete(null)}>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => setTransactionToDelete(t.id)}>
                              <Trash2 className="h-4 w-4" />
                              <span className="sr-only">Hapus</span>
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Apakah Anda yakin?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Tindakan ini tidak dapat dibatalkan. Ini akan menghapus transaksi secara permanen.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Batal</AlertDialogCancel>
                              <AlertDialogAction onClick={handleDeleteTransaction}>Lanjutkan</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
      {transactions.length > 5 && (
        <CardFooter className="justify-center">
          <Button
            onClick={() => setShowAllTransactions(!showAllTransactions)}
            variant="outline"
          >
            {showAllTransactions ? 'Tutup' : 'Lihat Lainnya'}
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
