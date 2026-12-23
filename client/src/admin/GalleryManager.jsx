import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ImagePlus, Pencil, Plus, Star, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { api, assetUrl, errorMessage } from '../lib/api.js';
import { STYLE_LABELS, STYLES } from '../lib/utils.js';
import Button from '../components/ui/Button.jsx';
import { Checkbox, Input, Select, Textarea } from '../components/ui/Field.jsx';
import Modal from '../components/ui/Modal.jsx';
import { EmptyState } from '../components/ui/Bits.jsx';
import { PageTitle } from './ui.jsx';

const schema = z.object({
  title: z.string().trim().min(2, 'Give the piece a title'),
  description: z.string().trim().optional(),
  style: z.string().min(1),
  placement: z.string().trim().optional(),
  tags: z.string().optional(),
  featured: z.boolean().optional(),
});

/** Reads the real width/height of the chosen file so the masonry can reserve the right space. */
const readAspect = (file) =>
  new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve(Number((img.width / img.height).toFixed(3)));
      URL.revokeObjectURL(url);
    };
    img.onerror = () => resolve(0.8);
    img.src = url;
  });

export default function GalleryManager() {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(null); // null | 'new' | item
  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'gallery'],
    queryFn: async () => (await api.get('/gallery', { params: { limit: 60 } })).data,
  });

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'gallery'] });
    queryClient.invalidateQueries({ queryKey: ['gallery'] });
    queryClient.invalidateQueries({ queryKey: ['admin', 'stats'] });
  };

  const remove = useMutation({
    mutationFn: (id) => api.delete(`/gallery/${id}`),
    onSuccess: () => { toast.success('Deleted'); refresh(); },
    onError: (err) => toast.error(errorMessage(err)),
  });

  const toggleFeatured = useMutation({
    mutationFn: (item) => api.put(`/gallery/${item._id}`, { ...item, tags: item.tags, featured: !item.featured }),
    onSuccess: refresh,
    onError: (err) => toast.error(errorMessage(err)),
  });

  return (
    <div className="mx-auto max-w-6xl">
      <PageTitle title="Gallery" subtitle="Upload and manage the pieces shown on the website. Star a piece to feature it on the home page.">
        <Button onClick={() => setEditing('new')}>
          <Plus className="size-4" /> Add piece
        </Button>
      </PageTitle>

      {isLoading ? (
        <div className="card h-64 animate-pulse" />
      ) : !data?.items.length ? (
        <EmptyState icon={ImagePlus} title="No pieces yet" text="Upload your first tattoo photo to bring the portfolio to life.">
          <Button onClick={() => setEditing('new')}>Add the first piece</Button>
        </EmptyState>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {data.items.map((item) => (
            <div key={item._id} className="card group overflow-hidden">
              <div className="relative aspect-square">
                <img src={assetUrl(item.imageUrl)} alt={item.title} loading="lazy" className="size-full object-cover" />
                <button
                  onClick={() => toggleFeatured.mutate(item)}
                  aria-label={item.featured ? 'Remove from featured' : 'Feature on home page'}
                  className="absolute right-2 top-2 rounded-full bg-ink/80 p-2 backdrop-blur hover:bg-ink"
                >
                  <Star className={`size-4 ${item.featured ? 'fill-gold text-gold' : 'text-bone'}`} />
                </button>
              </div>
              <div className="p-3">
                <p className="truncate text-sm font-medium">{item.title}</p>
                <p className="text-xs text-ash">{STYLE_LABELS[item.style]}</p>
                <div className="mt-3 flex gap-2">
                  <button onClick={() => setEditing(item)} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-smoke py-1.5 text-xs hover:border-gold hover:text-gold">
                    <Pencil className="size-3.5" /> Edit
                  </button>
                  <button
                    onClick={() => window.confirm(`Delete "${item.title}"?`) && remove.mutate(item._id)}
                    aria-label="Delete"
                    className="rounded-lg border border-smoke px-2.5 text-ash hover:border-crimson hover:text-crimson"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && <PieceModal item={editing === 'new' ? null : editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); refresh(); }} />}
    </div>
  );
}

function PieceModal({ item, onClose, onSaved }) {
  const isNew = !item;
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const fileRef = useRef(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      title: item?.title || '',
      description: item?.description || '',
      style: item?.style || 'realism',
      placement: item?.placement || '',
      tags: item?.tags?.join(', ') || '',
      featured: item?.featured || false,
    },
  });

  const pick = (f) => {
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const onSubmit = async (values) => {
    if (isNew && !file) return toast.error('Please choose an image.');
    try {
      if (isNew) {
        const form = new FormData();
        Object.entries({ ...values, featured: String(Boolean(values.featured)) }).forEach(([k, v]) => form.append(k, v ?? ''));
        form.append('aspect', String(await readAspect(file)));
        form.append('image', file);
        await api.post('/gallery', form);
      } else {
        await api.put(`/gallery/${item._id}`, { ...values, featured: Boolean(values.featured), aspect: item.aspect });
      }
      toast.success('Saved');
      onSaved();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const shown = preview || (item && assetUrl(item.imageUrl));

  return (
    <Modal open onClose={onClose} title={isNew ? 'Add a piece' : 'Edit piece'}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {isNew && (
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex h-44 w-full items-center justify-center overflow-hidden rounded-xl border border-dashed border-smoke text-sm text-ash hover:border-gold hover:text-gold"
          >
            {shown ? <img src={shown} alt="Preview" className="size-full object-contain" /> : <span className="flex flex-col items-center gap-2"><ImagePlus className="size-7" /> Choose an image (JPG, PNG, WebP, max 6MB)</span>}
          </button>
        )}
        {!isNew && shown && <img src={shown} alt={item.title} className="mx-auto h-40 rounded-xl border border-smoke object-contain" />}
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => pick(e.target.files?.[0])} />

        <Input label="Title" required error={errors.title} {...register('title')} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Select label="Style" {...register('style')}>
            {STYLES.map((s) => <option key={s} value={s}>{STYLE_LABELS[s]}</option>)}
          </Select>
          <Input label="Placement" placeholder="e.g. forearm" {...register('placement')} />
        </div>
        <Textarea label="Description" rows={3} {...register('description')} />
        <Input label="Tags" hint="Separate with commas" placeholder="moth, floral, black and grey" {...register('tags')} />
        <Checkbox label="Feature on the home page" {...register('featured')} />
        <Button type="submit" loading={isSubmitting} size="lg" className="w-full">
          {isNew ? 'Upload' : 'Save changes'}
        </Button>
      </form>
    </Modal>
  );
}
