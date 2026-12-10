import React, { useState, useEffect } from 'react';
import { Button, Modal, Switch } from 'glisse';
import {
  Shield,
  FileText,
  CheckCircle2,
  BarChart3,
  Globe,
  Activity,
  Lock,
  Smartphone,
  AlertTriangle,
} from 'lucide-react';

interface FeatureModalsProps {
  activeFeature: string | null;
  onClose: () => void;
  analyticsStats: {
    pageViews: number;
    projectViews: number;
    aiGenerations: number;
    rsvpCount: number;
  };
}

const FEATURE_TITLES: Record<string, string> = {
  privacy: 'Convocation Privacy Notice',
  terms: 'Academic Showcase Terms',
  security: 'Secrets Isolation & Force HTTPS',
  seo: 'Meta Tags, Social Preview & Favicon',
  sitemap: 'Sitemap, Robots.txt & Alt Text',
  performance: 'Load Speed & Image Optimization',
  accessibility: 'Contrast Mode & Mobile Readiness',
  links: 'Live Link Health Checker',
  analytics: 'Showcase Engagement Metrics',
  '404': 'Off the Convocation Stage',
};

export const FeatureModals: React.FC<FeatureModalsProps> = ({
  activeFeature,
  onClose,
  analyticsStats,
}) => {
  const [highContrast, setHighContrast] = useState(false);
  const [linkCheckResults, setLinkCheckResults] = useState<
    { url: string; status: string; ok: boolean }[] | null
  >(null);
  const [checkingLinks, setCheckingLinks] = useState(false);
  const [loadMetrics, setLoadMetrics] = useState({ domMs: '—', totalMs: '—' });

  useEffect(() => {
    setHighContrast(document.documentElement.classList.contains('high-contrast'));
    const navEntries = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    if (navEntries.length > 0) {
      const nav = navEntries[0];
      setLoadMetrics({
        domMs: `${Math.max(1, Math.round(nav.domContentLoadedEventEnd))}ms`,
        totalMs: `${Math.max(1, Math.round(nav.loadEventEnd || nav.responseEnd))}ms`,
      });
    }
  }, [activeFeature]);

  const handleHighContrastChange = (next: boolean) => {
    setHighContrast(next);
    document.documentElement.classList.toggle('high-contrast', next);
  };

  const runLinkCheck = async () => {
    setCheckingLinks(true);
    const routes = ['/', '/sitemap.xml', '/robots.txt', '/api/mcp'];
    const results = await Promise.all(
      routes.map(async (url) => {
        try {
          const res = await fetch(url);
          return { url, status: `${res.status} OK`, ok: res.ok };
        } catch {
          return { url, status: 'Network Error', ok: false };
        }
      })
    );
    setLinkCheckResults(results);
    setCheckingLinks(false);
  };

  return (
    <Modal
      open={Boolean(activeFeature)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={activeFeature ? FEATURE_TITLES[activeFeature] || 'Showcase System' : undefined}
      size="md"
      style={{ '--lg-modal-width': '620px' } as React.CSSProperties}
    >
      <div className="text-[#F1EDE4]">
        {activeFeature === 'privacy' && (
          <div>
            <div className="flex items-center gap-2 text-[#C4C0B6] font-semibold text-xs uppercase tracking-widest mb-3">
              <Shield className="w-4 h-4" />
              Privacy Policy
            </div>
            <div className="space-y-3 text-sm text-[#C4C0B6] leading-relaxed">
              <p>
                Apex Academy respects visitor privacy. This Convocation Showcase stores session analytics and cookie preferences strictly in your browser&apos;s local storage.
              </p>
              <p>
                RSVP details are validated on submission and never sold or distributed to third parties. All Gemini AI generation requests run exclusively on the server.
              </p>
              <p className="text-[#F1EDE4] text-xs">Contact: privacy@apex2026.edu</p>
            </div>
          </div>
        )}

        {activeFeature === 'terms' && (
          <div>
            <div className="flex items-center gap-2 text-[#C4C0B6] font-semibold text-xs uppercase tracking-widest mb-3">
              <FileText className="w-4 h-4" />
              Terms & Conditions
            </div>
            <div className="space-y-3 text-sm text-[#C4C0B6] leading-relaxed">
              <p>
                By exploring the Class of 2026 Convocation Showcase, visitors agree to respect intellectual property attributions and open-source licenses of each student team.
              </p>
              <p>
                All capstone source code and engineering documentation remain credited to their respective Class of 2026 authors under Apache 2.0 / MIT terms.
              </p>
            </div>
          </div>
        )}

        {activeFeature === 'security' && (
          <div>
            <div className="flex items-center gap-2 text-[#C4C0B6] font-semibold text-xs uppercase tracking-widest mb-3">
              <Lock className="w-4 h-4" />
              Security & Transport
            </div>
            <div className="space-y-4 text-sm text-[#C4C0B6] leading-relaxed">
              <div className="p-4 rounded-sm border border-[#F1EDE4]/15 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#F1EDE4] shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-[#F1EDE4] mb-1">Server-Side Secret Isolation</h4>
                  <p className="text-xs text-[#C4C0B6]">
                    Gemini API keys remain strictly on the Express backend (`server.ts`). Zero secrets are bundled into browser code.
                  </p>
                </div>
              </div>
              <div className="p-4 rounded-sm border border-[#F1EDE4]/15 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#F1EDE4] shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-[#F1EDE4] mb-1">HTTPS & HSTS Enforcement</h4>
                  <p className="text-xs text-[#C4C0B6]">
                    Strict-Transport-Security headers and production HTTPS redirection are enforced on every server response.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeFeature === 'seo' && (
          <div>
            <div className="flex items-center gap-2 text-[#C4C0B6] font-semibold text-xs uppercase tracking-widest mb-3">
              <Globe className="w-4 h-4" />
              Metadata & Social Sharing
            </div>
            <div className="space-y-3 text-sm text-[#C4C0B6] leading-relaxed">
              <p>Title & Description: Synced across `index.html` and `metadata.json`.</p>
              <p>Social Preview: `og:image` and `twitter:card` (`summary_large_image`) point to the Quantum Showcase render.</p>
              <p>Favicon: Embedded vector mortarboard SVG icon active in the browser tab.</p>
            </div>
          </div>
        )}

        {activeFeature === 'sitemap' && (
          <div>
            <div className="flex items-center gap-2 text-[#C4C0B6] font-semibold text-xs uppercase tracking-widest mb-3">
              <FileText className="w-4 h-4" />
              Crawlability & Accessibility
            </div>
            <div className="p-4 rounded-sm border border-[#F1EDE4]/15 font-mono-tabular text-xs text-[#F1EDE4] mb-4">
              <p>GET /sitemap.xml — Live XML route active</p>
              <p>GET /robots.txt — Live crawler directives active</p>
            </div>
            <p className="text-xs text-[#C4C0B6]">
              Every project visual and student monogram includes descriptive `alt` / `aria-label` attributes.
            </p>
          </div>
        )}

        {activeFeature === 'performance' && (
          <div>
            <div className="flex items-center gap-2 text-[#C4C0B6] font-semibold text-xs uppercase tracking-widest mb-3">
              <Activity className="w-4 h-4" />
              Measured Runtime Telemetry
            </div>
            <div className="grid grid-cols-3 gap-4 mb-4">
              <div className="p-4 rounded-sm border border-[#F1EDE4]/15 text-center">
                <div className="font-mono-tabular text-2xl font-bold text-[#F1EDE4]">{loadMetrics.domMs}</div>
                <div className="text-[11px] text-[#C4C0B6] mt-1">DOM Ready</div>
              </div>
              <div className="p-4 rounded-sm border border-[#F1EDE4]/15 text-center">
                <div className="font-mono-tabular text-2xl font-bold text-[#F1EDE4]">{loadMetrics.totalMs}</div>
                <div className="text-[11px] text-[#C4C0B6] mt-1">Page Load</div>
              </div>
              <div className="p-4 rounded-sm border border-[#F1EDE4]/15 text-center">
                <div className="font-mono-tabular text-2xl font-bold text-[#F1EDE4]">Lazy</div>
                <div className="text-[11px] text-[#C4C0B6] mt-1">Async Images</div>
              </div>
            </div>
            <p className="text-xs text-[#C4C0B6]">
              All offscreen images load lazily with asynchronous decoding and compressed local JPEG assets.
            </p>
          </div>
        )}

        {activeFeature === 'accessibility' && (
          <div>
            <div className="flex items-center gap-2 text-[#C4C0B6] font-semibold text-xs uppercase tracking-widest mb-3">
              <Smartphone className="w-4 h-4" />
              Accessibility & Responsive Design
            </div>
            <p className="text-sm text-[#C4C0B6] mb-6 leading-relaxed">
              Toggle High-Contrast WCAG AAA mode across the entire showcase for increased legibility across desktop and mobile viewports.
            </p>
            <div className="flex items-center justify-between p-4 rounded-sm border border-[#F1EDE4]/15">
              <span className="text-sm font-medium text-[#F1EDE4]">High-Contrast Mode</span>
              <Switch
                aria-label="High-Contrast Mode"
                checked={highContrast}
                onCheckedChange={handleHighContrastChange}
              />
            </div>
          </div>
        )}

        {activeFeature === 'links' && (
          <div>
            <div className="flex items-center gap-2 text-[#C4C0B6] font-semibold text-xs uppercase tracking-widest mb-3">
              <Globe className="w-4 h-4" />
              Route & Link Verification
            </div>
            <p className="text-sm text-[#C4C0B6] mb-4">
              Run live HTTP probes against the application&apos;s routes, sitemap, robots.txt, and MCP endpoint.
            </p>
            <Button
              variant="filled"
              tint="#E05336"
              loading={checkingLinks}
              onClick={runLinkCheck}
              className="mb-4"
            >
              {checkingLinks ? 'Checking Routes...' : 'Run Live Link Scan'}
            </Button>
            {linkCheckResults && (
              <div className="space-y-2">
                {linkCheckResults.map((r) => (
                  <div
                    key={r.url}
                    className="p-3 rounded-sm border border-[#F1EDE4]/15 flex items-center justify-between font-mono-tabular text-xs"
                  >
                    <span>{r.url}</span>
                    <span className={r.ok ? 'text-[#F1EDE4]' : 'text-[#E05336]'}>{r.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeFeature === 'analytics' && (
          <div>
            <div className="flex items-center gap-2 text-[#C4C0B6] font-semibold text-xs uppercase tracking-widest mb-3">
              <BarChart3 className="w-4 h-4" />
              Session Analytics
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-sm border border-[#F1EDE4]/15">
                <div className="font-mono-tabular text-2xl font-bold text-[#F1EDE4] mb-1">
                  {analyticsStats.pageViews}
                </div>
                <div className="text-xs text-[#C4C0B6]">Session Visits</div>
              </div>
              <div className="p-4 rounded-sm border border-[#F1EDE4]/15">
                <div className="font-mono-tabular text-2xl font-bold text-[#F1EDE4] mb-1">
                  {analyticsStats.projectViews}
                </div>
                <div className="text-xs text-[#C4C0B6]">Projects Inspected</div>
              </div>
              <div className="p-4 rounded-sm border border-[#F1EDE4]/15">
                <div className="font-mono-tabular text-2xl font-bold text-[#F1EDE4] mb-1">
                  {analyticsStats.aiGenerations}
                </div>
                <div className="text-xs text-[#C4C0B6]">Gemini AI Generations</div>
              </div>
              <div className="p-4 rounded-sm border border-[#F1EDE4]/15">
                <div className="font-mono-tabular text-2xl font-bold text-[#F1EDE4] mb-1">
                  {analyticsStats.rsvpCount}
                </div>
                <div className="text-xs text-[#C4C0B6]">Confirmed RSVPs</div>
              </div>
            </div>
          </div>
        )}

        {activeFeature === '404' && (
          <div className="text-center py-6">
            <AlertTriangle className="w-10 h-10 text-[#E05336] mx-auto mb-3" />
            <p className="font-mono-tabular text-xs uppercase tracking-widest text-[#C4C0B6] mb-2">
              Error 404 · Page Not Found
            </p>
            <p className="text-sm text-[#C4C0B6] max-w-md mx-auto mb-6">
              The showcase route you requested does not exist. Return to the main exhibition hall to explore Class of 2026 capstones.
            </p>
            <Button variant="filled" tint="#E05336" onClick={onClose}>
              Return to Showcase
            </Button>
          </div>
        )}
      </div>
    </Modal>
  );
};
