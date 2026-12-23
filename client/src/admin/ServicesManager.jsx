import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { api, errorMessage } from '../lib/api.js';
import { durationLabel, money } from '../lib/utils.js';
import Button from '../components/ui/Button.jsx';
import { Input, Textarea } from '../components/ui/Field.jsx';
import Modal from '../components/ui/Modal.jsx';
import { Badge } from '../components/ui/Bits.jsx';
import { PageTitle, Switch } from './ui.jsx';

// z.coerce turns the text typed in a number box into a real number
const schema = z.object({
  title: z.string().trim().min(2, 'Enter a title'),
  description: z.string().trim().optional(),
  durationMinutes: z.coerce.number().int().min(15, 'At least 15 minutes').max(720),
  startingPrice: z.coerce.number().min(0),
  currency: z.string().trim().length(3, '3-letter code, e.g. USD'),
  deposit: z.coerce.number().min(0),
});

export default function ServicesManager() {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(null);
  const { data: services = [], isLoading } = useQuery({
    queryKey: ['admin', 'services'],
    queryFn: async () => (await api.get('/services/all')).data.items,
  });

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'services'] });
    queryClient.invalidateQueries({ queryKey: ['services'] });
  };

  const toggle = useMutation({
    mutationFn: (s) => api.put(`/services/${s._id}`, { ...s, active: !s.active }),
    onSuccess: refresh,
    onError: (err) => toast.error(errorMessage(err)),
  });
  const remove = useMutation({
    mutationFn: (id) => api.delete(`/services/${id}`),
    onSuccess: () => { toast.success('Deleted'); refresh(); },
    onError: (err) => toast.error(errorMessage(err)),
  });

  return (
    <div className="mx-auto max-w-4xl">
      <PageTitle title="Services" subtitle="The session types clients can book. Duration decides how many time slots fit in a day.">
        <Button onClick={() => setEditing('new')}>
          <Plus className="size-4" /> Add service
        </Button>
      </PageTitle>

      {isLoading ? (
        <div className="card h-48 animate-pulse" />
      ) : (
        <div className="space-y-3">
          {services.map((s) => (
            <div key={s._id} className="card flex flex-wrap items-center gap-4 p-5">
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 font-display text-2xl">
                  {s.title} {!s.active && <Badge>Hidden</Badge>}
                </p>
                <p className="text-sm text-ash">
                  {durationLabel(s.durationMinutes)} · {s.startingPrice > 0 ? `from ${money(s.startingPrice, s.currency)}` : 'Free'}
                  {s.deposit > 0 ? ` · deposit ${money(s.deposit, s.currency)}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Switch checked={s.active} onChange={() => toggle.mutate(s)} label={`Show ${s.title}`} />
                <button onClick={() => setEditing(s)} aria-label="Edit" className="rounded-full p-2 text-ash hover:bg-smoke hover:text-gold">
                  <Pencil className="size-4" />
                </button>
                <button onClick={() => window.confirm(`Delete "${s.title}"?`) && remove.mutate(s._id)} aria-label="Delete" className="rounded-full p-2 text-ash hover:bg-smoke hover:text-crimson">
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && <ServiceModal service={editing === 'new' ? null : editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); refresh(); }} />}
    </div>
  );
}

function ServiceModal({ service, onClose, onSaved }) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: service
      ? { title: service.title, description: service.description, durationMinutes: service.durationMinutes, startingPrice: service.startingPrice, currency: service.currency, deposit: service.deposit }
      : { title: '', description: '', durationMinutes: 120, startingPrice: 0, currency: 'USD', deposit: 0 },
  });

  const onSubmit = async (values) => {
    try {
      const body = { ...values, currency: values.currency.toUpperCase(), description: values.description || '', active: service?.active ?? true, order: service?.order ?? 99 };
      if (service) await api.put(`/services/${service._id}`, body);
      else await api.post('/services', body);
      toast.success('Saved');
      onSaved();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <Modal open onClose={onClose} title={service ? 'Edit service' : 'New service'}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <Input label="Title" required error={errors.title} {...register('title')} />
        <Textarea label="Description" rows={3} {...register('description')} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Duration (minutes)" type="number" step="15" error={errors.durationMinutes} {...register('durationMinutes')} />
          <Input label="Currency" error={errors.currency} {...register('currency')} />
          <Input label="Starting price" type="number" error={errors.startingPrice} {...register('startingPrice')} />
          <Input label="Deposit" type="number" error={errors.deposit} {...register('deposit')} />
        </div>
        <Button type="submit" loading={isSubmitting} size="lg" className="w-full">
          Save
        </Button>
      </form>
    </Modal>
  );
}
