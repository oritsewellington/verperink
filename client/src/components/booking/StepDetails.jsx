import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ImagePlus, Loader2, X } from 'lucide-react';
import { toast } from 'sonner';
import { api, assetUrl, errorMessage } from '../../lib/api.js';
import { CURRENCY, sizeGuide } from '../../content.js';
import { money, SIZE_OPTIONS, STYLE_LABELS, STYLES } from '../../lib/utils.js';
import Button from '../ui/Button.jsx';
import { Checkbox, Input, Select, Textarea } from '../ui/Field.jsx';

/*
 * Validation for the whole form. Each line is "rule, message".
 * React Hook Form shows the message under the right field automatically.
 */
const schema = z.object({
  name: z.string().trim().min(2, 'Please enter your full name'),
  email: z.string().trim().email('Enter a valid email address'),
  phone: z.string().trim().min(6, 'Enter a phone number (WhatsApp is ideal)'),
  country: z.string().trim().min(2, 'Enter your country'),
  city: z.string().trim().min(2, 'Enter your city'),
  placement: z.string().trim().min(2, 'Where on the body? (e.g. forearm)'),
  size: z.enum(['small', 'medium', 'large', 'extra-large']),
  style: z.string().optional(),
  description: z.string().trim().min(10, 'Tell us a little more (10+ characters)'),
  agree: z.literal(true, { message: 'Please confirm to continue' }),
});

const MAX_IMAGES = 4;

export default function StepDetails({ defaults, images, onImages, onSubmit, onBack }) {
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { size: 'medium', agree: false, ...defaults },
  });
  const guide = sizeGuide[watch('size')];

  const upload = async (files) => {
    const room = MAX_IMAGES - images.length;
    const chosen = Array.from(files).slice(0, room);
    if (!chosen.length) return;
    setUploading(true);
    try {
      const urls = [];
      for (const file of chosen) {
        if (file.size > 6 * 1024 * 1024) {
          toast.error(`${file.name} is larger than 6MB`);
          continue;
        }
        const form = new FormData();
        form.append('image', file);
        const { data } = await api.post('/uploads/reference', form);
        urls.push(data.url);
      }
      onImages([...images, ...urls]);
    } catch (err) {
      toast.error(errorMessage(err, 'Upload failed. Use a JPG, PNG or WebP under 6MB.'));
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-8">
      <fieldset className="space-y-5">
        <legend className="mb-1 font-display text-2xl">About you</legend>
        <Input label="Full name" required autoComplete="name" error={errors.name} {...register('name')} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Input label="Email" type="email" required autoComplete="email" error={errors.email} {...register('email')} />
          <Input label="Phone / WhatsApp" type="tel" required autoComplete="tel" error={errors.phone} {...register('phone')} />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Input label="Country" required autoComplete="country-name" error={errors.country} {...register('country')} />
          <Input label="City" required autoComplete="address-level2" error={errors.city} {...register('city')} />
        </div>
      </fieldset>

      <fieldset className="space-y-5">
        <legend className="mb-1 font-display text-2xl">Your tattoo</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <Input label="Placement" placeholder="e.g. left forearm" required error={errors.placement} {...register('placement')} />
          <Select
            label="Approximate size"
            required
            error={errors.size}
            hint={guide ? `Starts from ${money(guide.from, CURRENCY)}, deposit ${money(guide.deposit, CURRENCY)}. Your exact quote comes after the artist reviews your idea.` : undefined}
            {...register('size')}
          >
            {SIZE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
        </div>
        <Select label="Style (optional)" error={errors.style} {...register('style')}>
          <option value="">Not sure yet</option>
          {STYLES.map((s) => (
            <option key={s} value={s}>
              {STYLE_LABELS[s]}
            </option>
          ))}
        </Select>
        <Textarea
          label="Describe your idea"
          required
          rows={5}
          hint="What is it, what does it mean to you, any colors or details?"
          error={errors.description}
          {...register('description')}
        />

        <div>
          <p className="mb-1.5 text-sm font-medium">Reference images (optional)</p>
          <div className="flex flex-wrap gap-3">
            {images.map((url) => (
              <div key={url} className="group relative size-24 overflow-hidden rounded-xl border border-smoke">
                <img src={assetUrl(url)} alt="Reference" className="size-full object-cover" />
                <button
                  type="button"
                  onClick={() => onImages(images.filter((u) => u !== url))}
                  aria-label="Remove image"
                  className="absolute right-1 top-1 rounded-full bg-ink/80 p-1 text-bone hover:bg-crimson"
                >
                  <X className="size-3.5" />
                </button>
              </div>
            ))}
            {images.length < MAX_IMAGES && (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="flex size-24 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-smoke text-xs text-ash transition-colors hover:border-gold hover:text-gold"
              >
                {uploading ? <Loader2 className="size-5 animate-spin" /> : <ImagePlus className="size-5" />}
                {uploading ? 'Uploading' : 'Add image'}
              </button>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => upload(e.target.files)} />
          <p className="mt-1.5 text-xs text-ash">Up to {MAX_IMAGES} images, JPG/PNG/WebP, 6MB each.</p>
        </div>
      </fieldset>

      <Checkbox
        error={errors.agree}
        label={
          <>
            I am 18 or older. I understand I will receive a written quote before paying, and that a deposit is required to confirm my booking, paid only through a request in the studio&apos;s live chat or a secure link. I agree to the{' '}
            <Link to="/terms" target="_blank" className="text-gold underline underline-offset-2">Terms</Link>,{' '}
            <Link to="/policy" target="_blank" className="text-gold underline underline-offset-2">Deposit policy</Link> and{' '}
            <Link to="/privacy" target="_blank" className="text-gold underline underline-offset-2">Privacy Policy</Link>.
          </>
        }
        {...register('agree')}
      />

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <Button type="button" variant="ghost" onClick={onBack}>
          Back
        </Button>
        <Button type="submit" size="lg">
          Review booking
        </Button>
      </div>
    </form>
  );
}
