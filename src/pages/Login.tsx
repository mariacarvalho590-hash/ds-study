import { zodResolver } from '@hookform/resolvers/zod';
import { BookOpenCheck, Loader2, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Navigate } from 'react-router-dom';
import { toast } from 'sonner';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/useAuth';

const loginSchema = z.object({
  email: z.string().email('Informe um email válido.'),
  password: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres.'),
});

const registerSchema = loginSchema.extend({
  name: z.string().min(2, 'Informe seu nome.'),
});

type LoginFormData = z.infer<typeof loginSchema>;
type RegisterFormData = z.infer<typeof registerSchema>;

export default function Login() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [loading, setLoading] = useState(false);
  const { session, login, register } = useAuth();

  const loginForm = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const registerForm = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '' },
  });

  if (session) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="flex min-h-screen bg-muted/30">
      <div className="hidden w-1/2 flex-col justify-between bg-gradient-to-br from-primary to-indigo-600 p-12 text-primary-foreground lg:flex">
        <div>
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-3xl bg-white/15 text-2xl font-bold">
            DS
          </div>
          <h1 className="mt-10 text-4xl font-bold leading-tight">Organize seus estudos com clareza, foco e constância.</h1>
          <p className="mt-4 max-w-lg text-lg text-primary-foreground/85">
            Planeje tarefas, acompanhe metas, visualize relatórios e receba lembretes inteligentes no DS Study.
          </p>
        </div>

        <div className="grid gap-4">
          <div className="rounded-3xl bg-white/10 p-5 backdrop-blur-sm">
            <div className="mb-3 inline-flex rounded-2xl bg-white/10 p-3">
              <BookOpenCheck className="h-6 w-6" />
            </div>
            <h2 className="font-semibold">Tudo conectado</h2>
            <p className="mt-2 text-sm text-primary-foreground/80">
              Matérias, tarefas, provas, metas e produtividade em um fluxo contínuo.
            </p>
          </div>
          <div className="rounded-3xl bg-white/10 p-5 backdrop-blur-sm">
            <div className="mb-3 inline-flex rounded-2xl bg-white/10 p-3">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h2 className="font-semibold">Dados seguros</h2>
            <p className="mt-2 text-sm text-primary-foreground/80">
              Autenticação e banco de dados protegidos com Supabase e políticas RLS.
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center p-4 sm:p-8">
        <Card className="w-full max-w-md shadow-xl">
          <CardHeader className="space-y-4">
            <div className="flex rounded-2xl bg-muted p-1">
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`flex-1 rounded-xl px-4 py-2 text-sm font-medium transition ${
                  mode === 'login' ? 'bg-background shadow-sm' : 'text-muted-foreground'
                }`}
              >
                Entrar
              </button>
              <button
                type="button"
                onClick={() => setMode('register')}
                className={`flex-1 rounded-xl px-4 py-2 text-sm font-medium transition ${
                  mode === 'register' ? 'bg-background shadow-sm' : 'text-muted-foreground'
                }`}
              >
                Criar conta
              </button>
            </div>
            <div>
              <CardTitle>{mode === 'login' ? 'Bem-vindo de volta' : 'Crie sua conta'}</CardTitle>
              <CardDescription>
                {mode === 'login'
                  ? 'Entre com seu email e senha para acessar o DS Study.'
                  : 'Cadastre-se para começar a organizar seus estudos.'}
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            {mode === 'login' ? (
              <form
                className="space-y-4"
                onSubmit={loginForm.handleSubmit(async (values) => {
                  setLoading(true);
                  const error = await login(values.email, values.password);
                  setLoading(false);

                  if (error) {
                    toast.error('Não foi possível entrar.', { description: error });
                    return;
                  }

                  toast.success('Login realizado com sucesso!');
                })}
              >
                <div className="space-y-2">
                  <Label htmlFor="login-email">Email</Label>
                  <Input id="login-email" type="email" placeholder="voce@exemplo.com" {...loginForm.register('email')} />
                  {loginForm.formState.errors.email && (
                    <p className="text-sm text-destructive">{loginForm.formState.errors.email.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="login-password">Senha</Label>
                  <Input id="login-password" type="password" placeholder="******" {...loginForm.register('password')} />
                  {loginForm.formState.errors.password && (
                    <p className="text-sm text-destructive">{loginForm.formState.errors.password.message}</p>
                  )}
                </div>
                <Button className="w-full" type="submit" disabled={loading}>
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  Entrar
                </Button>
              </form>
            ) : (
              <form
                className="space-y-4"
                onSubmit={registerForm.handleSubmit(async (values) => {
                  setLoading(true);
                  const error = await register(values.name, values.email, values.password);
                  setLoading(false);

                  if (error) {
                    toast.error('Não foi possível criar a conta.', { description: error });
                    return;
                  }

                  toast.success('Conta criada com sucesso!', {
                    description: 'Se o projeto exigir confirmação de email, verifique sua caixa de entrada.',
                  });
                })}
              >
                <div className="space-y-2">
                  <Label htmlFor="register-name">Nome</Label>
                  <Input id="register-name" placeholder="Seu nome" {...registerForm.register('name')} />
                  {registerForm.formState.errors.name && (
                    <p className="text-sm text-destructive">{registerForm.formState.errors.name.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="register-email">Email</Label>
                  <Input id="register-email" type="email" placeholder="voce@exemplo.com" {...registerForm.register('email')} />
                  {registerForm.formState.errors.email && (
                    <p className="text-sm text-destructive">{registerForm.formState.errors.email.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="register-password">Senha</Label>
                  <Input id="register-password" type="password" placeholder="******" {...registerForm.register('password')} />
                  {registerForm.formState.errors.password && (
                    <p className="text-sm text-destructive">{registerForm.formState.errors.password.message}</p>
                  )}
                </div>
                <Button className="w-full" type="submit" disabled={loading}>
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  Criar conta
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
