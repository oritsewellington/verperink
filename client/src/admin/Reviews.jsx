import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, EyeOff, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { api, errorMessage } from '../lib/api.js';
import { fmtDate } from '../lib/dates.js';
import Button from '../components/ui/Button.jsx';
import { Input, Textarea } from '../components/ui/Field.jsx';
import Modal from '../components/ui/Modal.jsx';
import { Badge, EmptyState, Stars } from '../components/ui/Bits.jsx';
import { PageTitle } from './ui.jsx';

export default function Reviews() {
  const queryClient = useQueryClient();
  const [adding, setAdding] = useState(false);
  const { data: items = [], isLoading } = useQuery({ queryKey: ['admin', 'reviews'], queryFn: async () => (await api.get('/testimonials/all')).data.items });

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'reviews'] });
    queryClient.invalidateQueries({ queryKey: ['testimonials'] });
    queryClient.invalidateQueries({ queryKey: ['admin', 'stats'] });
  };
  const setApproved = useMutation({
    mutationFn: ({ id, approved }) => api.patch(`/testimonials/${id}`, { approved }),
    onSuccess: refresh,
    onError: (err) => toast.error(errorMessage(err)),
  });
  const remove = useMutation({
    mutationFn: (id) => api.delete(`/testimonials/${id}`),
    onSuccess: refresh,
  });

  return (
    <div className="mx-auto max-w-4xl">
      <PageTitle title="Reviews" subtitle="Client reviews stay hidden until you approve them. You can also add your own.">
        <Button onClick={() => setAdding(true)}>
          <Plus className="size-4" /> Add review
        </Button>
      </PageTitle>

      {isLoading ? (
        <div className="card h-40 animate-pulse" />
      ) : items.length === 0 ? (
        <EmptyState title="No reviews yet" text="Clients can leave a review from the home page." />
      ) : (
        <div className="space-y-3">
          {items.map((r) => (
            <article key={r._id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-medium">
                    {r.name} {r.location && <span className="font-normal text-ash">· {r.location}</span>}
                  </p>
                  <div className="mt-1 flex items-center gap-3">
                    <Stars value={r.rating} size={14} />
                    <span className="text-xs text-ash">{fmtDate(r.createdAt)}</span>
                  </div>
                </div>
                <Badge tone={r.approved ? 'green' : 'gold'}>{r.approved ? 'Visible' : 'Waiting'}</Badge>
              </div>
              <p className="mt-3 text-[15px] leading-relaxed text-bone/90">{r.text}</p>
              <div className="mt-4 flex gap-2">
                {r.approved ? (
                  <Button size="sm" variant="outline" onClick={() => setApproved.mutate({ id: r._id, approved: false })}>
                    <EyeOff className="size-4" /> Hide
                  </Button>
                ) : (
                  <Button size="sm" onClick={() => setApproved.mutate({ id: r._id, approved: true })}>
                    <Check className="size-4" /> Approve
                  </Button>
                )}
                <Button size="sm" variant="danger" onClick={() => window.confirm('Delete this review?') && remove.mutate(r._id)}>
                  <Trash2 className="size-4" /> Delete
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}

      {adding && <AddReview onClose={() => setAdding(false)} onSaved={() => { setAdding(false); refresh(); }} />}
    </div>
  );
}

function AddReview({ onClose, onSaved }) {
  const [v, setV] = useState({ name: '', location: '', text: '', rating: 5 });
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post('/testimonials/admin', { ...v, rating: Number(v.rating) });
      toast.success('Review added');
      onSaved();
    } catch (err) {
      toast.error(errorMessage(err));
      setBusy(false);
    }
  };
  return (
    <Modal open onClose={onClose} title="Add a review">
      <form onSubmit={submit} className="space-y-4">
        <Input label="Client name" required value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} />
        <Input label="City / country" value={v.location} onChange={(e) => setV({ ...v, location: e.target.value })} />
        <Input label="Rating (1 to 5)" type="number" min="1" max="5" value={v.rating} onChange={(e) => setV({ ...v, rating: e.target.value })} />
        <Textarea label="Review" required rows={4} value={v.text} onChange={(e) => setV({ ...v, text: e.target.value })} />
        <Button type="submit" size="lg" loading={busy} className="w-full">Add review</Button>
      </form>
    </Modal>
  );
}
