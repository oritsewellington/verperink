import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Star } from 'lucide-react';
import { toast } from 'sonner';
import { api, errorMessage } from '../../lib/api.js';
import { cn } from '../../lib/utils.js';
import Button from '../ui/Button.jsx';
import { Input, Textarea } from '../ui/Field.jsx';
import Modal from '../ui/Modal.jsx';

// The whole "validation" for this form is these 4 lines. Messages appear under each field automatically.
const schema = z.object({
  name: z.string().trim().min(2, 'Please enter your name'),
  location: z.string().trim().optional(),
  text: z.string().trim().min(20, 'Please write a sentence or two (20+ characters)'),
});

export default function ReviewForm({ open, onClose }) {
  const [rating, setRating] = useState(5);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (values) => {
    try {
      await api.post('/testimonials', { ...values, rating });
      toast.success('Thank you! Your review will appear once it has been approved.');
      reset();
      onClose();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Leave a review">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <p className="mb-1.5 text-sm font-medium">Your rating</p>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button type="button" key={n} onClick={() => setRating(n)} aria-label={`${n} stars`} className="p-1">
                <Star className={cn('size-7 transition-colors', n <= rating ? 'fill-gold text-gold' : 'text-smoke')} />
              </button>
            ))}
          </div>
        </div>
        <Input label="Your name" error={errors.name} required {...register('name')} />
        <Input label="City / country" placeholder="e.g. Austin, TX" error={errors.location} {...register('location')} />
        <Textarea label="Your experience" rows={4} error={errors.text} required {...register('text')} />
        <Button type="submit" loading={isSubmitting} className="w-full" size="lg">
          Submit review
        </Button>
      </form>
    </Modal>
  );
}
