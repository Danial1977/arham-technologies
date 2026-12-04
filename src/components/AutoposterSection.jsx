import React, { useState, useEffect } from 'react';
import {
  Bot,
  Database,
  Clock,
  Cpu,
  Share2,
  ShieldCheck,
  Play,
  Pause,
  ArrowRight,
  ExternalLink,
  CheckCircle2,
} from 'lucide-react';
import { YoutubeIcon } from './BrandIcons';

const ORDER = ['ai', 'queues', 'triggers', 'engine', 'ytfb', 'ig', 'state'];

const STAGES = {
  ai: {
    title: '1. AI & Media Layer',
    badge: 'Generative AI / Content Prep',
    icon: Bot,
    summary: 'Generates vertical videos, 2K covers, SEO titles, hashtags & daily schedule slots',
    details:
      'Upstream generative AI models and content workflows synthesize 1080x1920 vertical videos, 2K thumbnail artwork, platform-specific titles, descriptions, keyword tags, and target publishing schedules (5:00 AM, 6:00 PM, 8:00 PM, and 11:00 PM PKT).',
    highlights: [
      'Generates 1080x1920 H.264 vertical videos paired with 2K JPEG covers',
      'Produces SEO-optimized titles, hashtags, and keyword metadata',
      'Assigns channel-specific daily cadences across multiple accounts',
    ],
  },
  queues: {
    title: '2. Queue State Synchronization',
    badge: 'CSV + XLSX Contracts',
    icon: Database,
    summary: 'Local queue.* (YT/FB) & Git-synced instagram_queue.* (newest timestamp wins)',
    details:
      'Separates local batch jobs (queue.csv / queue.xlsx for YouTube and Facebook) from cloud-synced Instagram Reels (instagram_queue.csv / instagram_queue.xlsx). The loader inspects Git commit timestamps so the most recently updated queue file automatically takes precedence.',
    highlights: [
      'Clean separation between local YouTube/Facebook and cloud Instagram queues',
      'Supports both CSV and Excel (.xlsx) workflows seamlessly',
      'Git commit-time resolution avoids stale spreadsheet overrides',
    ],
  },
  triggers: {
    title: '3. Dual Scheduling & Edge Cron',
    badge: 'Event-Driven Triggers',
    icon: Clock,
    summary: 'Local CLI runs or Cloudflare Worker Cron -> GitHub workflow_dispatch',
    details:
      'Local YouTube and Facebook batches run directly from the CLI with native platform scheduling, while a Cloudflare Worker (autoposter-instagram-cron) fires on exact UTC cron windows corresponding to PKT time slots and dispatches GitHub Actions via workflow_dispatch.',
    highlights: [
      'Cloudflare Worker triggers reliably on UTC schedules (05:01, 18:01, 19:31, 20:01, 23:01 PKT)',
      'Eliminates GitHub native scheduled cron drift and missed slots',
      'Passes encrypted tokens safely via repository/worker secrets',
    ],
  },
  engine: {
    title: '4. Core Orchestrator (autoposter.py)',
    badge: 'Python Automation Engine',
    icon: Cpu,
    summary: 'OAuth refresh, target routing, ffmpeg media optimization & cover URL hosting',
    details:
      'The Python execution engine filters pending targets, refreshes per-channel YouTube OAuth tokens, compresses YouTube thumbnails exceeding 2 MB via ffmpeg, ensures Instagram H.264/faststart compliance, and uploads local cover images to public fallback hosting when required by Meta.',
    highlights: [
      'Multi-account channel routing with bare-name & platform target matching',
      'Automatic ffmpeg compression for >2 MB thumbnails and strict Reel bitrates',
      'Public cover image URL fallback hosting for Instagram Graph API',
    ],
  },
  ytfb: {
    title: '5A. YouTube Data v3 & Facebook Reels',
    badge: 'Local Batch + Native Scheduling',
    icon: YoutubeIcon,
    summary: 'YouTube Shorts (publishAt) & Meta video_reels (native SCHEDULED state)',
    details:
      'Streams video payloads and custom thumbnails to YouTube Data API v3 with ISO publishAt timestamps, and publishes Facebook Reels via Meta Graph API v25.0 (start -> upload -> finish) using native SCHEDULED unix timestamps under the Verified Live Meta App.',
    highlights: [
      'Dedicated per-channel OAuth token files for multiple YouTube brands',
      'Resumable Meta Graph API video_reels uploads with preferred cover thumbnails',
      'Live Business Portfolio verification & compliant privacy/data-deletion endpoints',
    ],
  },
  ig: {
    title: '5B. GitHub Actions -> Instagram Reels',
    badge: 'Serverless CI/CD Runner',
    icon: Share2,
    summary: 'Concurrency-locked runner pulls main -> rupload + media_publish on Instagram',
    details:
      'Triggered workflows acquire a single-flight concurrency lock, fetch and reset cleanly to the latest origin/main so prior state commits are never missed, stream MP4s to rupload.facebook.com with cover_url attached, poll container status until FINISHED, and publish.',
    highlights: [
      'Workflow concurrency lock + post-wait origin/main sync prevents duplicate posts',
      'Executes in Asia/Karachi timezone for accurate local slot evaluation',
      'Polls Instagram container processing before triggering media_publish',
    ],
  },
  state: {
    title: '6. Idempotent Ledger & Cleanup',
    badge: 'Observability & Hygiene',
    icon: ShieldCheck,
    summary: 'posted.json dedup key (file|target) + logs + git rm uploaded media',
    details:
      'Every published target writes an immutable video_file|target record with media ID and timestamp into posted.json. Once all queued targets for a media asset succeed on GitHub, the runner stages git rm on the processed video and thumbnail files to keep the repo lean.',
    highlights: [
      'Idempotent file|target ledger prevents duplicate uploads across retries',
      'Verifies no unposted queue row depends on an asset before deletion',
      'Commits posted.json and execution logs back to main automatically',
    ],
  },
};

export default function AutoposterSection() {
  const [activeStage, setActiveStage] = useState('engine');
  const [branchFilter, setBranchFilter] = useState('all');
  const [autoTour, setAutoTour] = useState(false);

  useEffect(() => {
    if (!autoTour) return undefined;
    const id = window.setInterval(() => {
      setActiveStage((prev) => {
        const idx = ORDER.indexOf(prev);
        return ORDER[(idx + 1) % ORDER.length];
      });
    }, 2400);
    return () => window.clearInterval(id);
  }, [autoTour]);

  const handleSelectStage = (id) => {
    setAutoTour(false);
    setActiveStage(id);
  };

  const current = STAGES[activeStage];
  const CurrentIcon = current.icon;

  const isDimmed = (branch) =>
    (branchFilter === 'local' && branch === 'cloud') ||
    (branchFilter === 'cloud' && branch === 'local');

  return (
    <section
      id="autoposter"
      className="py-24 bg-[#FAF7F2] relative border-t border-[#E8DFD5]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E8DFD5] text-xs font-bold text-[#8C5E2D] uppercase tracking-widest mb-3 shadow-2xs">
            Interactive Workflow Blueprint
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#26160C] tracking-tight font-['Manrope']">
            AI Automation:{' '}
            <span className="bg-gradient-to-r from-[#8C5E2D] via-[#B89F70] to-[#523C1B] bg-clip-text text-transparent">
              Autoposter
            </span>
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#664E40]">
            End-to-end automated publishing pipeline connecting AI-generated media, structured schedules, Cloudflare edge cron triggers, and GitHub Actions across YouTube, Facebook, and Instagram.
          </p>
        </div>

        {/* Interactive Diagram Shell */}
        <div className="rounded-3xl bg-[#1F150D] border border-[#3A2910] p-5 sm:p-8 shadow-xl text-[#FAF7F2]">
          {/* Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-6 border-b border-[#3A2910]">
            <p className="text-xs sm:text-sm text-[#D5C4A1] font-medium">
              Click any stage below to inspect its workflow mechanics and safeguards.
            </p>

            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Pipeline filter and tour controls">
              {[
                { id: 'all', label: 'Full Architecture' },
                { id: 'local', label: 'Local (YT + FB)' },
                { id: 'cloud', label: 'Cloud (IG)' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={branchFilter === tab.id}
                  onClick={() => setBranchFilter(tab.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                    branchFilter === tab.id
                      ? 'bg-[#B89F70] text-[#1F150D] border-[#B89F70]'
                      : 'bg-[#2A1D13] text-[#D5C4A1] border-[#3A2910] hover:border-[#8C5E2D] hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}

              <button
                type="button"
                aria-pressed={autoTour}
                onClick={() => setAutoTour((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                  autoTour
                    ? 'bg-[#8C5E2D] text-white border-[#B89F70]'
                    : 'bg-[#2A1D13] text-[#D5C4A1] border-[#3A2910] hover:border-[#8C5E2D] hover:text-white'
                }`}
              >
                {autoTour ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{autoTour ? 'Stop Tour' : 'Auto-Tour'}</span>
              </button>

              <a
                href="/autoposter-workflow/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#2A1D13] text-[#D5C4A1] border border-[#3A2910] hover:border-[#8C5E2D] hover:text-white transition-colors"
              >
                <span>Standalone View</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Flow Row 1: Upstream AI -> Queues -> Triggers */}
          <div className="grid grid-cols-1 lg:grid-cols-11 gap-3 items-center mb-4">
            <StageNode
              id="ai"
              stage={STAGES.ai}
              selected={activeStage === 'ai'}
              dimmed={isDimmed('both')}
              onSelect={handleSelectStage}
              className="lg:col-span-3"
            />
            <FlowArrow className="lg:col-span-1" />
            <StageNode
              id="queues"
              stage={STAGES.queues}
              selected={activeStage === 'queues'}
              dimmed={isDimmed('both')}
              onSelect={handleSelectStage}
              className="lg:col-span-3"
            />
            <FlowArrow className="lg:col-span-1" />
            <StageNode
              id="triggers"
              stage={STAGES.triggers}
              selected={activeStage === 'triggers'}
              dimmed={isDimmed('both')}
              onSelect={handleSelectStage}
              className="lg:col-span-3"
            />
          </div>

          {/* Flow Row 2: Core Engine -> Branching APIs -> Ledger */}
          <div className="grid grid-cols-1 lg:grid-cols-11 gap-3 items-stretch">
            <StageNode
              id="engine"
              stage={STAGES.engine}
              selected={activeStage === 'engine'}
              dimmed={isDimmed('both')}
              onSelect={handleSelectStage}
              className="lg:col-span-3"
            />
            <FlowArrow className="lg:col-span-1 flex items-center justify-center" />
            <div className="lg:col-span-4 grid grid-rows-2 gap-3">
              <StageNode
                id="ytfb"
                stage={STAGES.ytfb}
                selected={activeStage === 'ytfb'}
                dimmed={isDimmed('local')}
                onSelect={handleSelectStage}
                accent="local"
              />
              <StageNode
                id="ig"
                stage={STAGES.ig}
                selected={activeStage === 'ig'}
                dimmed={isDimmed('cloud')}
                onSelect={handleSelectStage}
                accent="cloud"
              />
            </div>
            <FlowArrow className="lg:col-span-1 flex items-center justify-center" />
            <StageNode
              id="state"
              stage={STAGES.state}
              selected={activeStage === 'state'}
              dimmed={isDimmed('both')}
              onSelect={handleSelectStage}
              className="lg:col-span-2"
            />
          </div>

          {/* Stage Details Inspector */}
          <div
            aria-live="polite"
            className="mt-6 pt-6 border-t border-[#3A2910] grid grid-cols-1 lg:grid-cols-12 gap-5"
          >
            <div className="lg:col-span-7 rounded-2xl bg-[#2A1D13] border border-[#3A2910] p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-3 mb-3">
                <div className="w-9 h-9 rounded-lg bg-[#1F150D] border border-[#8C5E2D] flex items-center justify-center text-[#B89F70]">
                  <CurrentIcon className="w-4 h-4" />
                </div>
                <h3 className="text-lg font-bold text-[#FAF7F2] font-['Manrope']">
                  {current.title}
                </h3>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#1F150D] border border-[#8C5E2D]/60 text-[#D5C4A1]">
                  {current.badge}
                </span>
              </div>
              <p className="text-sm text-[#D5C4A1] leading-relaxed">
                {current.details}
              </p>
            </div>

            <div className="lg:col-span-5 rounded-2xl bg-[#2A1D13] border border-[#3A2910] p-5 sm:p-6">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#B89F70] mb-3 font-['Manrope']">
                Section Details &amp; Safeguards
              </h4>
              <ul className="space-y-2.5 text-xs sm:text-sm text-[#FAF7F2]">
                {current.highlights.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#B89F70] shrink-0 mt-0.5" />
                    <span className="text-[#E8DFD5]">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function StageNode({ id, stage, selected, dimmed, onSelect, className = '', accent }) {
  const Icon = stage.icon;
  const badgeColor =
    accent === 'local'
      ? 'text-[#7DD3FC] border-[#0369A1]/60'
      : accent === 'cloud'
      ? 'text-[#F9A8D4] border-[#BE185D]/60'
      : 'text-[#D5C4A1] border-[#3A2910]';

  return (
    <button
      type="button"
      onClick={() => onSelect(id)}
      aria-pressed={selected}
      className={`text-left p-4 rounded-2xl border transition-all duration-150 flex flex-col justify-center gap-2 ${className} ${
        dimmed ? 'opacity-35' : 'opacity-100'
      } ${
        selected
          ? 'bg-[#2E2014] border-[#D5C4A1] ring-2 ring-[#B89F70]/50 shadow-lg'
          : 'bg-[#2A1D13] border-[#3A2910] hover:border-[#8C5E2D]'
      }`}
    >
      <div className="flex items-center justify-between gap-2 w-full">
        <span className="inline-flex items-center gap-2 text-sm font-bold text-[#FAF7F2]">
          <Icon className="w-4 h-4 text-[#B89F70] shrink-0" />
          <span>{stage.title}</span>
        </span>
        <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#1F150D] border whitespace-nowrap ${badgeColor}`}>
          {stage.badge.split(' ')[0]}
        </span>
      </div>
      <p className="text-xs text-[#D5C4A1] leading-snug">{stage.summary}</p>
    </button>
  );
}

function FlowArrow({ className = '' }) {
  return (
    <div className={`flex items-center justify-center py-1 text-[#B89F70] ${className}`} aria-hidden="true">
      <ArrowRight className="w-5 h-5 rotate-90 lg:rotate-0" />
    </div>
  );
}
