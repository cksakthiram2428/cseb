import React, { useState, useMemo } from 'react';
import { Button, Input, Modal, Select } from 'glisse';
import { CheckCircle2, ShieldCheck, User, Mail } from 'lucide-react';

interface ConvocationRsvpModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRsvpSuccess?: () => void;
}

export const ConvocationRsvpModal: React.FC<ConvocationRsvpModalProps> = ({
  isOpen,
  onClose,
  onRsvpSuccess,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('Alumni / Guest');
  const [guests, setGuests] = useState('1');
  const [mathAnswer, setMathAnswer] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const challenge = useMemo(() => {
    const a = 4;
    const b = 5;
    return { a, b, answer: String(a + b) };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (honeypot.trim() !== '') {
      setError('Automated submission blocked.');
      return;
    }

    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    if (name.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!emailValid) {
      setError('Please enter a valid email address.');
      return;
    }
    if (mathAnswer.trim() !== challenge.answer) {
      setError(`Incorrect verification answer. Please solve ${challenge.a} + ${challenge.b}.`);
      return;
    }

    onRsvpSuccess?.();
    setSubmitted(true);
  };

  return (
    <Modal
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title="Ceremony RSVP & Guest Pass"
      size="md"
    >
      {!submitted ? (
        <div>
          <p className="text-xs text-[#C4C0B6] mb-5 leading-relaxed">
            Reserve your seat for the Class of 2026 graduation ceremony and live capstone exhibition in the Grand Auditorium.
          </p>

          {error && (
            <div className="p-3 rounded-sm border border-[#E05336]/50 text-[#E05336] text-xs mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="hidden" aria-hidden="true">
              <label>Leave this field blank</label>
              <input
                type="text"
                tabIndex={-1}
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="rsvp-name" className="block text-xs font-medium text-[#C4C0B6] uppercase tracking-wider mb-1.5">
                Full Name
              </label>
              <Input
                id="rsvp-name"
                type="text"
                required
                placeholder="Dr. Jane Doe"
                icon={<User className="w-4 h-4" />}
                value={name}
                onValueChange={setName}
                className="max-w-none"
              />
            </div>

            <div>
              <label htmlFor="rsvp-email" className="block text-xs font-medium text-[#C4C0B6] uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <Input
                id="rsvp-email"
                type="email"
                required
                placeholder="jane.doe@university.edu"
                icon={<Mail className="w-4 h-4" />}
                value={email}
                onValueChange={setEmail}
                className="max-w-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="rsvp-role" className="block text-xs font-medium text-[#C4C0B6] uppercase tracking-wider mb-1.5">
                  Attendee Type
                </label>
                <Select
                  id="rsvp-role"
                  value={role}
                  onValueChange={setRole}
                  className="w-full"
                  items={[
                    { value: 'Alumni / Guest', label: 'Alumni / Guest' },
                    { value: 'Industry Partner', label: 'Industry Partner' },
                    { value: 'Faculty', label: 'Faculty Member' },
                    { value: 'Family', label: 'Family Member' },
                  ]}
                />
              </div>
              <div>
                <label htmlFor="rsvp-guests" className="block text-xs font-medium text-[#C4C0B6] uppercase tracking-wider mb-1.5">
                  Total Guests
                </label>
                <Select
                  id="rsvp-guests"
                  value={guests}
                  onValueChange={setGuests}
                  className="w-full"
                  items={[
                    { value: '1', label: '1 Person' },
                    { value: '2', label: '2 Persons' },
                    { value: '3', label: '3 Persons' },
                    { value: '4', label: '4 Persons' },
                  ]}
                />
              </div>
            </div>

            <div className="p-4 rounded-sm border border-[#F1EDE4]/15">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#F1EDE4] mb-2">
                <ShieldCheck className="w-4 h-4" />
                Spam Protection Check
              </div>
              <label htmlFor="rsvp-captcha" className="block text-xs text-[#C4C0B6] mb-1.5">
                What is {challenge.a} + {challenge.b}?
              </label>
              <Input
                id="rsvp-captcha"
                type="text"
                required
                placeholder="Enter result"
                value={mathAnswer}
                onValueChange={setMathAnswer}
                size="sm"
                className="max-w-none"
              />
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                variant="filled"
                tint="#E05336"
                size="lg"
                className="w-full text-xs uppercase tracking-[0.12em] font-semibold"
              >
                Confirm Ceremony Pass
              </Button>
            </div>
          </form>
        </div>
      ) : (
        <div className="text-center py-6">
          <div className="w-16 h-16 bg-transparent flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8 text-[#F1EDE4]" />
          </div>
          <h3 className="font-display text-2xl font-bold text-[#F1EDE4] mb-2">RSVP Confirmed</h3>
          <p className="text-sm text-[#C4C0B6] mb-6 leading-relaxed">
            Thank you, <span className="text-[#F1EDE4] font-semibold">{name}</span>. Your pass for {guests} ({role}) is registered under <span className="text-[#F1EDE4]">{email}</span>.
          </p>
          <Button
            variant="filled"
            tint="#E05336"
            size="lg"
            onClick={() => {
              setSubmitted(false);
              onClose();
            }}
          >
            Done
          </Button>
        </div>
      )}
    </Modal>
  );
};
