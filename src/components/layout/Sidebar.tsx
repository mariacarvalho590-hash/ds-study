import {
  BarChart3,
  BookOpen,
  ClipboardList,
  GraduationCap,
  Home,
  LogOut,
  Settings,
  Target,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';

import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';

interface SidebarProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const links = [
  { to: '/', label: 'Início', icon: Home },
  { to: '/tasks', label: 'Tarefas', icon: ClipboardList },
  { to: '/subjects', label: 'Matérias', icon: BookOpen },
  { to: '/exams', label: 'Provas', icon: GraduationCap },
  { to: '/goals', label: 'Metas', icon: Target },
  { to: '/settings', label: 'Configurações', icon: Settings },
  { to: '/reports', label: 'Relatórios', icon: BarChart3 },
];

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { logout } = useAuth();

  return (
    <div className="flex h-full flex-col">
      <div className="px-3 py-4">
        <div className="mb-6 rounded-2xl border bg-card p-4 shadow-sm">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">DS Study</p>
          <h2 className="mt-1 text-lg font-semibold">Sua rotina de estudos em um só lugar</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Organize tarefas, acompanhe metas e visualize seu progresso diário.
          </p>
        </div>

        <nav className="space-y-1">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={onNavigate}
                end={link.to === '/'}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all hover:bg-accent hover:text-accent-foreground',
                    isActive && 'bg-primary text-primary-foreground shadow-sm hover:bg-primary/90 hover:text-primary-foreground',
                  )
                }
              >
                <Icon className="h-4 w-4" />
                {link.label}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto border-t p-3">
        <Button
          variant="outline"
          className="w-full justify-start gap-2"
          onClick={async () => {
            await logout();
            onNavigate?.();
          }}
        >
          <LogOut className="h-4 w-4" />
          Sair
        </Button>
      </div>
    </div>
  );
}

export function Sidebar({ open, onOpenChange }: SidebarProps) {
  return (
    <>
      <aside className="hidden w-72 border-r bg-card/50 md:flex md:min-h-[calc(100vh-4rem)]">
        <SidebarContent />
      </aside>

      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent side="left" className="w-[88vw] max-w-xs p-0">
          <SheetHeader className="border-b p-4">
            <SheetTitle>Menu</SheetTitle>
            <SheetDescription>Navegue pelas áreas do DS Study.</SheetDescription>
          </SheetHeader>
          <SidebarContent onNavigate={() => onOpenChange(false)} />
        </SheetContent>
      </Sheet>
    </>
  );
}
