import { BookOpenCheck, Sparkles } from 'lucide-react';

import { Card, CardContent } from '@/components/ui/card';

interface GreetingProps {
  name: string;
}

export function Greeting({ name }: GreetingProps) {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Bom dia' : hour < 18 ? 'Boa tarde' : 'Boa noite';

  return (
    <Card className="overflow-hidden border-none bg-gradient-to-r from-primary to-indigo-500 text-primary-foreground shadow-lg">
      <CardContent className="flex flex-col gap-6 p-6 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
            <Sparkles className="h-4 w-4" />
            Continue consistente
          </div>
          <h1 className="text-2xl font-bold md:text-3xl">
            {greeting}, {name.split(' ')[0]} 👋
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-primary-foreground/85 md:text-base">
            Veja sua produtividade, acompanhe metas e mantenha seus estudos sempre organizados.
          </p>
        </div>

        <div className="rounded-2xl bg-white/10 p-4 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-white/15 p-3">
              <BookOpenCheck className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-primary-foreground/80">Foco do dia</p>
              <p className="font-semibold">Priorize tarefas com prazo próximo</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
