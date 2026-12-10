import React, { useState, useEffect } from 'react';
import { Button, Glass } from 'glisse';
import { Shield } from 'lucide-react';

interface CookieBannerProps {
  forceOpen?: boolean;
  onDismiss?: () => void;
}

export const CookieBanner: React.FC<CookieBannerProps> = ({ forceOpen = false, onDismiss }) => {
  const [accepted, setAccepted] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('apex_cookie_consent');
    if (consent && !forceOpen) {
      setAccepted(true);
    } else if (forceOpen) {
      setAccepted(false);
    }
  }, [forceOpen]);

  const handleAccept = () => {
    localStorage.setItem('apex_cookie_consent', 'true');
    setAccepted(true);
    onDismiss?.();
  };

  if (accepted) return null;

  return (
    <Glass
      variant="regular"
      className="fixed bottom-5 left-5 right-5 sm:left-auto sm:right-6 sm:max-w-md z-40 p-5 rounded-[20px]"
    >
      <div className="flex items-start gap-3.5">
        <div className="p-1.5 text-[#F1EDE4] shrink-0">
          <Shield className="w-4 h-4" />
        </div>
        <div>
          <h4 className="text-sm font-semibold text-[#F1EDE4] mb-1">Cookie & Session Preferences</h4>
          <p className="text-xs text-[#C4C0B6] mb-3.5 leading-relaxed">
            Essential storage preserves your contrast settings, ceremony pass state, and project analytics.
          </p>
          <div className="flex items-center gap-3">
            <Button
              variant="filled"
              tint="#E05336"
              size="sm"
              onClick={handleAccept}
              className="text-xs uppercase tracking-wider font-semibold"
            >
              Accept
            </Button>
            <Button
              variant="glass"
              size="sm"
              onClick={handleAccept}
              className="text-xs font-medium"
            >
              Essential Only
            </Button>
          </div>
        </div>
      </div>
    </Glass>
  );
};
