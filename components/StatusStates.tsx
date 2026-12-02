'use client';

import { CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export function LoadingState({ text = 'Думаем…' }: { text?: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border/50 bg-muted/40 p-4" role="status">
      <Loader2 className="h-5 w-5 animate-spin text-primary" />
      <p className="text-sm text-muted-foreground">{text}</p>
    </div>
  );
}

export function ErrorState({ message }: { message: string }) {
  return (
    <Alert variant="destructive" role="alert">
      <AlertCircle className="h-4 w-4" />
      <AlertTitle>Что-то пошло не так</AlertTitle>
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  );
}

export function SuccessState({ message }: { message: string }) {
  return (
    <Alert role="status">
      <CheckCircle2 className="h-4 w-4 text-primary" />
      <AlertTitle>Готово!</AlertTitle>
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  );
}
