import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { BellRing, MoonStar, Save } from 'lucide-react';
import { useEffect } from 'react';
import { toast } from 'sonner';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useAuth } from '@/hooks/useAuth';

const settingsSchema = z.object({
  full_name: z.string().min(2, 'Informe seu nome.'),
  theme: z.enum(['light', 'dark', 'system']),
  notifications_enabled: z.boolean(),
});

type SettingsFormData = z.infer<typeof settingsSchema>;

export default function SettingsPage() {
  const { user, updateProfile } = useAuth();

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { isSubmitting, errors },
  } = useForm<SettingsFormData>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      full_name: user?.full_name || '',
      theme: user?.theme || 'system',
      notifications_enabled: user?.notifications_enabled ?? true,
    },
  });

  useEffect(() => {
    reset({
      full_name: user?.full_name || '',
      theme: user?.theme || 'system',
      notifications_enabled: user?.notifications_enabled ?? true,
    });
  }, [reset, user?.full_name, user?.notifications_enabled, user?.theme]);

  const requestNotifications = async () => {
    if (!('Notification' in window)) {
      toast.error('Seu navegador não suporta notificações.');
      return;
    }

    const permission = await Notification.requestPermission();
    toast.info(`Permissão de notificação: ${permission}`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Configurações</h1>
        <p className="text-sm text-muted-foreground">Personalize sua experiência, tema e preferências de lembrete.</p>
      </div>

      <div className="grid gap-4 xl:grid-cols-[2fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Perfil</CardTitle>
            <CardDescription>Atualize seus dados visíveis no sistema.</CardDescription>
          </CardHeader>
          <CardContent>
            <form
              className="space-y-5"
              onSubmit={handleSubmit(async (values) => {
                const error = await updateProfile(values);
                if (error) {
                  toast.error('Não foi possível salvar as configurações.', { description: error });
                  return;
                }
                toast.success('Configurações salvas com sucesso.');
              })}
            >
              <div className="space-y-2">
                <Label htmlFor="full_name">Nome completo</Label>
                <Input id="full_name" placeholder="Seu nome" {...register('full_name')} />
                {errors.full_name && <p className="text-sm text-destructive">{errors.full_name.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" value={user?.email || ''} disabled />
              </div>

              <div className="space-y-2">
                <Label htmlFor="theme">Tema</Label>
                <Select id="theme" {...register('theme')}>
                  <option value="light">Claro</option>
                  <option value="dark">Escuro</option>
                  <option value="system">Sistema</option>
                </Select>
              </div>

              <div className="flex items-center justify-between rounded-2xl border p-4">
                <div>
                  <p className="font-medium">Notificações</p>
                  <p className="text-sm text-muted-foreground">Lembretes de tarefas próximas e provas agendadas.</p>
                </div>
                <Controller
                  control={control}
                  name="notifications_enabled"
                  render={({ field }) => <Switch checked={field.value} onCheckedChange={field.onChange} />}
                />
              </div>

              <Button type="submit" disabled={isSubmitting}>
                <Save className="h-4 w-4" />
                {isSubmitting ? 'Salvando...' : 'Salvar alterações'}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MoonStar className="h-4 w-4" />
                Tema ativo
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">O tema atual segue a preferência escolhida no seu perfil.</p>
              <p className="mt-3 font-semibold capitalize">{user?.theme || 'system'}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BellRing className="h-4 w-4" />
                Permissão do navegador
              </CardTitle>
              <CardDescription>Ative as notificações do navegador para lembretes mais visíveis.</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full" onClick={() => void requestNotifications()}>
                Solicitar permissão
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
