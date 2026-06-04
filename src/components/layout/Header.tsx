import { Bell, Menu, MoonStar, Settings, Sun, UserCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { getInitials } from '@/lib/utils';

interface HeaderProps {
  onMenuToggle: () => void;
}

export function Header({ onMenuToggle }: HeaderProps) {
  const { user } = useAuth();

  const toggleTheme = () => {
    const isDark = document.documentElement.classList.contains('dark');
    document.documentElement.classList.toggle('dark', !isDark);
    localStorage.setItem('ds-study-theme', isDark ? 'light' : 'dark');
  };

  return (
    <header className="sticky top-0 z-30 border-b bg-background/80 backdrop-blur-xl">
      <div className="flex h-16 items-center justify-between px-4 md:px-6">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={onMenuToggle} className="md:hidden">
            <Menu className="h-5 w-5" />
          </Button>
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary text-lg font-bold text-primary-foreground shadow-md">
              DS
            </div>
            <div>
              <p className="text-base font-semibold leading-none">DS Study</p>
              <p className="text-xs text-muted-foreground">Sistema de Organização de Estudos</p>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={toggleTheme}>
            <Sun className="h-5 w-5 dark:hidden" />
            <MoonStar className="hidden h-5 w-5 dark:block" />
          </Button>
          <Button asChild variant="ghost" size="icon">
            <Link to="/settings">
              <Bell className="h-5 w-5" />
            </Link>
          </Button>
          <Button asChild variant="ghost" className="gap-2 rounded-full pl-2 pr-3">
            <Link to="/settings">
              <Avatar className="h-9 w-9 border">
                <AvatarImage src={user?.avatar_url ?? undefined} alt={user?.full_name ?? 'Perfil'} />
                <AvatarFallback>{getInitials(user?.full_name || user?.email)}</AvatarFallback>
              </Avatar>
              <div className="hidden text-left sm:block">
                <p className="max-w-[120px] truncate text-sm font-medium">{user?.full_name || 'Meu perfil'}</p>
                <p className="text-xs text-muted-foreground">{user?.email || 'Configurações'}</p>
              </div>
            </Link>
          </Button>
          <div className="hidden items-center gap-2 rounded-full border px-3 py-2 md:flex">
            <UserCircle className="h-4 w-4 text-muted-foreground" />
            <Link to="/settings" className="text-sm text-muted-foreground hover:text-foreground">
              Perfil
            </Link>
            <Settings className="h-4 w-4 text-muted-foreground" />
          </div>
        </div>
      </div>
    </header>
  );
}
