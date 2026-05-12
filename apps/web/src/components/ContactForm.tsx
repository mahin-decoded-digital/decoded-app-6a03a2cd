import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

interface ContactFormProps {
  onSubmit: (values: { name: string; email: string; company: string; message: string }) => Promise<void>;
}

interface ContactErrors {
  name?: string;
  email?: string;
  company?: string;
  message?: string;
}

export const ContactForm = ({ onSubmit }: ContactFormProps) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<ContactErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const validate = (): ContactErrors => {
    const nextErrors: ContactErrors = {};

    if (name.trim().length < 2) {
      nextErrors.name = 'Please enter your full name.';
    }

    if (!email.includes('@') || email.trim().length < 6) {
      nextErrors.email = 'Enter a valid email address.';
    }

    if (company.trim().length < 2) {
      nextErrors.company = 'Please share your company or team name.';
    }

    if (message.trim().length < 20) {
      nextErrors.message = 'Share a little more detail so we can help.';
    }

    return nextErrors;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    setSubmitted(false);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        name: name.trim(),
        email: email.trim(),
        company: company.trim(),
        message: message.trim(),
      });
      setName('');
      setEmail('');
      setCompany('');
      setMessage('');
      setSubmitted(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-border bg-card p-8 shadow-sm">
      <div className="space-y-2">
        <h2 className="text-2xl font-semibold">Tell us about your next initiative</h2>
        <p className="text-sm text-muted-foreground">We will respond with a tailored workflow recommendation and rollout plan.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="contact-name">Name</Label>
          <Input id="contact-name" value={name} onChange={(event) => setName(event.target.value)} aria-invalid={Boolean(errors.name)} />
          {errors.name ? <p className="text-sm text-destructive">{errors.name}</p> : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="contact-email">Email</Label>
          <Input id="contact-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} aria-invalid={Boolean(errors.email)} />
          {errors.email ? <p className="text-sm text-destructive">{errors.email}</p> : null}
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="contact-company">Company</Label>
          <Input id="contact-company" value={company} onChange={(event) => setCompany(event.target.value)} aria-invalid={Boolean(errors.company)} />
          {errors.company ? <p className="text-sm text-destructive">{errors.company}</p> : null}
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="contact-message">Project details</Label>
          <Textarea id="contact-message" rows={6} value={message} onChange={(event) => setMessage(event.target.value)} aria-invalid={Boolean(errors.message)} />
          {errors.message ? <p className="text-sm text-destructive">{errors.message}</p> : null}
        </div>
      </div>
      <div className="flex items-center justify-between gap-4">
        {submitted ? <p className="text-sm text-primary">Thanks — your message has been saved and is ready for follow-up.</p> : <span />}
        <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Sending...' : 'Send message'}</Button>
      </div>
    </form>
  );
};
