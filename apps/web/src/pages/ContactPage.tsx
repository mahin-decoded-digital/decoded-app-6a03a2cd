import { Mail, MessageCircle, Phone } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ContactForm } from '@/components/ContactForm';
import { useProjectStore } from '@/stores/projectStore';

import { useEffect } from 'react'
export default function ContactPage() {
  // === auto fetch-on-mount (backend planner) ===
  const fetchProjects = useProjectStore((s) => s.fetchProjects);
  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);
  // === end auto fetch-on-mount ===

  const addMessage = useProjectStore((state) => state.addMessage);
  const messages = useProjectStore((state) => state.messages);

  return (
    <div className="space-y-8">
      <section className="grid gap-6 rounded-3xl border border-border bg-white p-8 shadow-sm lg:grid-cols-[0.95fr_1.05fr]">
        <div className="space-y-4">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-muted-foreground">Contact</p>
          <h1 className="text-3xl font-bold tracking-tight">Plan your next launch with BrightPlan Studio</h1>
          <p className="max-w-xl leading-7 text-muted-foreground">
            Share your project goals, delivery challenges, and timeline needs. We will turn your brief into a clear workflow recommendation.
          </p>
          <div className="grid gap-4">
            {[
              { icon: Mail, title: 'Email', detail: 'hello@brightplan.studio' },
              { icon: Phone, title: 'Phone', detail: '+1 (555) 210-4800' },
              { icon: MessageCircle, title: 'Response time', detail: 'Typically within one business day' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.title} className="rounded-2xl border-border bg-card shadow-sm">
                  <CardContent className="flex items-center gap-4 p-5">
                    <div className="rounded-full bg-secondary p-3">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">{item.title}</p>
                      <p className="text-sm text-muted-foreground">{item.detail}</p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
        <ContactForm onSubmit={async (values) => addMessage(values)} />
      </section>

      <section className="rounded-3xl border border-border bg-card p-8 shadow-sm">
        <CardHeader className="px-0 pt-0">
          <CardTitle className="text-2xl">Recent contact submissions</CardTitle>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          {messages.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              Submitted messages will appear here after the contact form is completed.
            </div>
          ) : (
            <div className="grid gap-4">
              {messages.map((message) => (
                <div key={message.id} className="rounded-2xl border border-border p-5">
                  <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                    <div>
                      <p className="font-semibold text-foreground">{message.name}</p>
                      <p className="text-sm text-muted-foreground">{message.email} · {message.company}</p>
                    </div>
                    <p className="text-sm text-muted-foreground">Saved in your workspace</p>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">{message.message}</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </section>
    </div>
  );
}