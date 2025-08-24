'use client';

import { useRef } from 'react';
import type { FormEvent, RefObject } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, Send } from 'lucide-react';

interface TransactionInputProps {
  formAction: (event: FormEvent<HTMLFormElement>) => void;
  isPending: boolean;
}

export function TransactionInput({ formAction, isPending }: TransactionInputProps) {
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <footer className="sticky bottom-0 p-2 sm:p-4 bg-background/80 backdrop-blur-sm border-t z-10">
      <form ref={formRef} onSubmit={formAction} className="max-w-3xl mx-auto">
        <div className="relative">
          <Input
            name="userInput"
            placeholder="cth., 'Makan siang 50rb'"
            className="pr-14 h-12 text-sm sm:text-base"
            disabled={isPending}
            autoComplete="off"
          />
          <Button type="submit" size="icon" className="absolute right-1.5 top-1/2 -translate-y-1/2 h-9 w-11" disabled={isPending}>
            {isPending ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
            <span className="sr-only">Kirim</span>
          </Button>
        </div>
      </form>
    </footer>
  );
}
