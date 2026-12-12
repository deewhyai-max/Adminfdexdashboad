/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, MotionConfig } from 'motion/react';
import {
  ArrowRight,
  Car,
  ShieldCheck,
  Route,
  SlidersHorizontal,
  Globe,
  Check,
  MessageCircle,
  UserCheck,
  Clock,
  Layers,
  MapPin,
  PauseCircle,
  Package
} from 'lucide-react';
import AuthGateway, { AuthMode } from './AuthGateway';
import heroDispatchImg from '../assets/images/hero_global_dispatch_1797085352054.jpg';
import capabilitySortImg from '../assets/images/capability_route_sort_1797085349129.jpg';
import capabilityVehicleImg from '../assets/images/capability_vehicle_cargo_1797085350646.jpg';

interface LandingPageProps {
  onLogin: (user: any) => void;
}

const WHATSAPP_URL =
  'https://wa.me/2347018346110?text=Hello%2C%20I%20would%20like%20to%20activate%20my%20Global%20Dispatch%20monthly%20plan%20(%E2%82%A65%2C000).';

const ROUTE_STAGES_PREVIEW = [
  {
    stage: '01',
    name: 'Shipping label created',
    hubRole: 'Origin Ship Center',
    summary:
      'Captures the 12-digit waybill ID, shipper metadata, package specifications, and multi-currency valuation the instant the label is forged.',
    timing: 'Created at submission timestamp',
  },
  {
    stage: '02',
    name: 'Package received by carrier',
    hubRole: 'Origin Station Scan',
    summary:
      'Logs verified origin station intake while shielding the sender’s residential address from public transit facility displays.',
    timing: 'Scheduled interval 1 of 7',
  },
  {
    stage: '03',
    name: 'In Transit',
    hubRole: 'Regional SuperHub Sort',
    summary:
      'Routes through the selected regional corridor (North America, Europe, Asia-Pacific, or Middle East gateway ramps).',
    timing: 'Scheduled interval 2 of 7',
  },
  {
    stage: '04',
    name: 'On the way',
    hubRole: 'Gateway Flight Corridor',
    summary:
      'Tracks long-haul linehaul transport between export hubs and destination regional entry terminals.',
    timing: 'Scheduled interval 3 of 7',
  },
  {
    stage: '05',
    name: 'Arriving at destination facility',
    hubRole: 'Destination Ramp Terminal',
    summary:
      'Records arrival at the destination metro gateway ramp prior to local facility breakdown and clearance.',
    timing: 'Scheduled interval 4 of 7',
  },
  {
    stage: '06',
    name: 'At local facility',
    hubRole: 'Local Delivery Station',
    summary:
      'Stages parcels, pallets, vehicles, or custom freight at the destination station for route assignment.',
    timing: 'Scheduled interval 5 of 7',
  },
  {
    stage: '07',
    name: 'Out for Delivery',
    hubRole: 'Final Courier Dispatch',
    summary:
      'Signals active local courier run toward the recipient’s delivery zone; operators can still trigger On Hold overrides if needed.',
    timing: 'Scheduled interval 6 of 7',
  },
  {
    stage: '08',
    name: 'Delivered',
    hubRole: 'Recipient Destination',
    summary:
      'Completes the 8-stage timeline at the target estimated delivery date with signature requirement notes preserved.',
    timing: 'Target 17:00 arrival on due date',
  },
];

const WORKFLOW_STEPS = [
  {
    number: '01.',
    title: 'Register Dispatcher Account',
    description:
      'Create your account via Sign Up with your full name, phone number, optional agency name, email, and password.',
  },
  {
    number: '02.',
    title: 'Administrator Review & Approval',
    description:
      'Every new registration opens in Pending Approval until reviewed and cleared by the portal administrator.',
  },
  {
    number: '03.',
    title: 'Confirm ₦5,000 Monthly Plan',
    description:
      'Keep full shipment creation active for ₦5,000 per month by confirming payment via WhatsApp (+234 701 834 6110).',
  },
  {
    number: '04.',
    title: 'Dispatch & Sync Live Tracking',
    description:
      'Generate 12-digit tracking numbers, customize 8-stage transit milestones, toggle holds, and update customer views immediately.',
  },
];

const PLAN_FEATURES = [
  '12-digit formatted tracking number generation on every shipment',
  'Automated 8-stage hub routing with manual milestone editing',
  'Support for Boxes, Freight Pallets, Car / Vehicle & Custom Cargo',
  'One-click On Hold / Release overrides and Auto-Advance toggle',
  'Multi-currency valuation across USD, NGN, EUR, GBP, CAD & AUD',
  'Direct synchronization with the public shipment tracking portal',
];

export default function LandingPage({ onLogin }: LandingPageProps) {
  const [authMode, setAuthMode] = useState<AuthMode>('signin');
  const [activeStageIdx, setActiveStageIdx] = useState<number>(2);

  const navigateToAuth = (targetMode: AuthMode) => {
    setAuthMode(targetMode);
    const el = document.getElementById('portal-access');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const selectedStage = ROUTE_STAGES_PREVIEW[activeStageIdx] || ROUTE_STAGES_PREVIEW[0];

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-white text-slate-900 font-sans overflow-x-clip selection:bg-fedex-orange/20 selection:text-fedex-purple">
        {/* Top Bar Contract: Single Row, 3 Zones */}
        <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/90">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
            {/* Zone 1: Single-line Brand Wordmark */}
            <a
              href="#top"
              className="font-display font-extrabold text-lg sm:text-xl tracking-tight text-fedex-purple whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fedex-orange rounded"
            >
              Global <span className="text-fedex-orange">Dispatch</span>
            </a>

            {/* Zone 2: Clean Text Nav Links */}
            <nav
              aria-label="Primary"
              className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
            >
              <a
                href="#routing"
                className="hover:text-fedex-purple transition-colors whitespace-nowrap shrink-0 underline-offset-4 hover:underline"
              >
                Routing
              </a>
              <a
                href="#capabilities"
                className="hover:text-fedex-purple transition-colors whitespace-nowrap shrink-0 underline-offset-4 hover:underline"
              >
                Capabilities
              </a>
              <a
                href="#workflow"
                className="hover:text-fedex-purple transition-colors whitespace-nowrap shrink-0 underline-offset-4 hover:underline"
              >
                Workflow
              </a>
              <a
                href="#pricing"
                className="hover:text-fedex-purple transition-colors whitespace-nowrap shrink-0 underline-offset-4 hover:underline"
              >
                Pricing
              </a>
              <a
                href="#portal-access"
                onClick={(e) => {
                  e.preventDefault();
                  navigateToAuth('signin');
                }}
                className="hover:text-fedex-purple transition-colors whitespace-nowrap shrink-0 underline-offset-4 hover:underline"
              >
                Sign In
              </a>
            </nav>

            {/* Zone 3: Single Primary Action */}
            <div className="flex items-center shrink-0">
              <button
                type="button"
                onClick={() => navigateToAuth('signup')}
                className="min-h-[40px] sm:min-h-[42px] bg-fedex-orange hover:bg-[#e55a00] text-white font-semibold text-sm px-4 sm:px-5 py-2 rounded-lg transition-all duration-150 active:scale-[0.98] flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fedex-purple"
              >
                <span>Sign Up</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </header>

        <main id="top">
          {/* Section 1: Flagship Express Hero */}
          <section className="relative bg-[#120822] text-white border-b border-white/10">
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(77,20,140,0.45),transparent_55%),radial-gradient(circle_at_88%_78%,rgba(255,102,0,0.16),transparent_48%)] pointer-events-none"
            />

            <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-10 pb-12 sm:pt-14 lg:pt-20 lg:pb-16 relative z-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
                {/* Left Focal Proposition */}
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  className="lg:col-span-6 flex flex-col justify-center"
                >
                  <p className="text-xs sm:text-sm font-medium text-fedex-orange tracking-wide mb-4">
                    Express Freight · Parcel & Vehicle Operations
                  </p>

                  <h1
                    className="font-display font-extrabold text-white tracking-[-0.03em] leading-[1.06] mb-5"
                    style={{
                      fontSize: 'clamp(2.25rem, 4.2vw, 3.75rem)',
                      textWrap: 'balance',
                    }}
                  >
                    Command Every Shipment From Label to Delivery.
                  </h1>

                  <p className="text-slate-200 text-base sm:text-lg leading-relaxed max-w-xl mb-8">
                    Issue 12-digit tracking waybills, automate 8-stage corridor milestones, dispatch boxes, enclosed vehicles, or custom cargo, and synchronize live status updates across every customer tracking view.
                  </p>

                  <div className="flex flex-col sm:flex-row sm:items-center gap-3.5 mb-7">
                    <button
                      type="button"
                      onClick={() => navigateToAuth('signup')}
                      className="min-h-[48px] bg-fedex-orange hover:bg-[#e55a00] text-white font-semibold px-7 py-3 rounded-xl shadow-lg shadow-fedex-orange/25 transition-all duration-150 active:scale-[0.98] flex items-center justify-center gap-2.5 text-base whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <span>Create Dispatcher Account</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => navigateToAuth('signin')}
                      className="min-h-[48px] bg-white/8 hover:bg-white/14 border border-white/20 text-white font-semibold px-6 py-3 rounded-xl transition-all duration-150 active:scale-[0.98] text-base whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fedex-orange"
                    >
                      Sign In
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm text-slate-300">
                    <span className="font-mono tabular-nums text-white font-semibold">
                      ₦5,000 / month
                    </span>
                    <span aria-hidden="true" className="text-slate-500">·</span>
                    <span>Administrator approval required</span>
                    <span aria-hidden="true" className="text-slate-500">·</span>
                    <a
                      href={WHATSAPP_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-300 hover:text-emerald-200 underline underline-offset-4 transition-colors"
                    >
                      WhatsApp +234 701 834 6110
                    </a>
                  </div>
                </motion.div>

                {/* Right Editorial Hub Visual */}
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                  className="lg:col-span-6"
                >
                  <div className="relative h-full min-h-[280px] sm:min-h-[360px] lg:min-h-[450px] rounded-2xl overflow-hidden bg-gradient-to-br from-[#231042] to-[#0D0916] border border-white/15 shadow-2xl">
                    <img
                      src={heroDispatchImg}
                      alt="Express air cargo terminal and aircraft apron illuminated in violet and amber twilight"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#120822] via-[#120822]/35 to-transparent"
                    />
                    <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-7 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                      <div>
                        <p className="text-xs font-medium text-fedex-orange mb-1">
                          Unified Control Workspace
                        </p>
                        <p className="font-display text-white text-lg sm:text-xl font-bold leading-snug">
                          Automated Waypoint & Tracking Control
                        </p>
                      </div>
                      <span className="font-mono text-xs text-white/95 bg-fedex-purple/95 px-3.5 py-2 rounded-lg border border-white/15 self-start sm:self-auto whitespace-nowrap tabular-nums">
                        8 Transit Stages
                      </span>
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* 4-Column Platform Spec Strip */}
              <div className="mt-12 pt-8 border-t border-white/12 grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
                <div>
                  <p className="font-mono text-2xl sm:text-3xl font-bold text-white tabular-nums">
                    08 Stages
                  </p>
                  <p className="text-xs sm:text-sm text-slate-300 mt-1">
                    End-to-end milestone pipeline
                  </p>
                </div>
                <div>
                  <p className="font-mono text-2xl sm:text-3xl font-bold text-white tabular-nums">
                    12-Digit ID
                  </p>
                  <p className="text-xs sm:text-sm text-slate-300 mt-1">
                    Formatted waybill numbers
                  </p>
                </div>
                <div>
                  <p className="font-mono text-2xl sm:text-3xl font-bold text-fedex-orange tabular-nums">
                    ₦5,000 / mo
                  </p>
                  <p className="text-xs sm:text-sm text-slate-300 mt-1">
                    Flat monthly dispatcher access
                  </p>
                </div>
                <div>
                  <p className="font-mono text-2xl sm:text-3xl font-bold text-white tabular-nums">
                    06 Currencies
                  </p>
                  <p className="text-xs sm:text-sm text-slate-300 mt-1">
                    USD, NGN, EUR, GBP, CAD & AUD
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Section 2: Interactive 8-Stage Route Blueprint */}
          <section id="routing" className="py-16 sm:py-20 lg:py-24 bg-[#FAFAFC] border-b border-slate-200/80">
            <div className="max-w-7xl mx-auto px-4 sm:px-8">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-12"
              >
                <div className="max-w-2xl">
                  <p className="text-xs font-semibold text-fedex-purple tracking-wide mb-2.5">
                    Transit Mechanics
                  </p>
                  <h2
                    className="font-display font-extrabold text-slate-950 tracking-[-0.025em] leading-tight"
                    style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', textWrap: 'balance' }}
                  >
                    Eight Structured Milestones From Creation to Handoff
                  </h2>
                </div>
                <p className="text-slate-600 text-sm sm:text-base max-w-md leading-relaxed">
                  Select any stage below to inspect how the route engine calculates hub locations, spacing intervals, and hold controls.
                </p>
              </motion.div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                {/* Interactive Stage Selector List */}
                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {ROUTE_STAGES_PREVIEW.map((item, idx) => {
                    const isSelected = idx === activeStageIdx;
                    return (
                      <button
                        key={item.stage}
                        type="button"
                        onClick={() => setActiveStageIdx(idx)}
                        className={`min-h-[56px] text-left px-4 py-3.5 rounded-xl border transition-all duration-150 cursor-pointer flex items-center gap-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fedex-orange ${
                          isSelected
                            ? 'bg-fedex-purple border-fedex-purple text-white shadow-sm'
                            : 'bg-white border-slate-200 text-slate-900 hover:border-fedex-purple/40'
                        }`}
                      >
                        <span
                          className={`font-mono text-xs font-bold tabular-nums shrink-0 ${
                            isSelected ? 'text-fedex-orange' : 'text-slate-400'
                          }`}
                        >
                          {item.stage}
                        </span>
                        <span className="font-semibold text-sm leading-snug truncate">
                          {item.name}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Stage Detail Readout */}
                <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-4 pb-5 mb-5 border-b border-slate-100">
                      <span className="font-mono text-sm font-bold text-fedex-orange tabular-nums">
                        Stage {selectedStage.stage} of 08
                      </span>
                      <span className="text-xs font-medium text-slate-500">
                        {selectedStage.timing}
                      </span>
                    </div>

                    <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-950 mb-2">
                      {selectedStage.name}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed mb-6">
                      {selectedStage.summary}
                    </p>
                  </div>

                  <div className="pt-5 border-t border-slate-100 grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <p className="text-slate-400 font-medium mb-1">Facility Mapping</p>
                      <p className="font-semibold text-slate-900 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-fedex-purple shrink-0" aria-hidden="true" />
                        <span className="truncate">{selectedStage.hubRole}</span>
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-400 font-medium mb-1">Manual Override</p>
                      <p className="font-semibold text-slate-900 flex items-center gap-1.5">
                        <PauseCircle className="w-3.5 h-3.5 text-fedex-orange shrink-0" aria-hidden="true" />
                        <span className="truncate">Hold / Time Editable</span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Section 3: Asymmetric Capabilities Grid */}
          <section id="capabilities" className="py-16 sm:py-20 lg:py-24 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-8">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="max-w-2xl mb-12 lg:mb-14"
              >
                <p className="text-xs font-semibold text-fedex-purple tracking-wide mb-2.5">
                  Platform Architecture
                </p>
                <h2
                  className="font-display font-extrabold text-slate-950 tracking-[-0.025em] leading-tight mb-4"
                  style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', textWrap: 'balance' }}
                >
                  Built for Parcel, Freight & Enclosed Vehicle Dispatch
                </h2>
                <p className="text-slate-600 text-base sm:text-lg leading-relaxed">
                  Structured cargo manifests, regional hub selection, and real-time hold controls in one cohesive operator interface.
                </p>
              </motion.div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Wide Optical Sorting Photography Card */}
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.4 }}
                  className="lg:col-span-7 rounded-2xl overflow-hidden border border-slate-200 bg-[#120822] text-white relative min-h-[320px] sm:min-h-[360px] flex flex-col justify-end group"
                >
                  <img
                    src={capabilitySortImg}
                    alt="Modern parcel sorting hub with kraft cartons moving across aluminum conveyor lanes"
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover opacity-70 group-hover:scale-[1.02] transition-transform duration-500"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#120822] via-[#120822]/65 to-transparent"
                  />
                  <div className="relative z-10 p-6 sm:p-9 max-w-xl">
                    <div className="w-10 h-10 rounded-xl bg-fedex-purple flex items-center justify-center mb-4">
                      <Route className="w-5 h-5 text-white" aria-hidden="true" />
                    </div>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-white mb-2">
                      Regional Corridor & Hub Routing
                    </h3>
                    <p className="text-slate-200 text-sm sm:text-base leading-relaxed">
                      Calculate domestic or international transit routes across gateway hubs, customize scheduled scan timestamps, and shield personal shipper street addresses from outside transit stages.
                    </p>
                  </div>
                </motion.div>

                {/* Solid Brand Purple Hold Override Card */}
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.4, delay: 0.06 }}
                  className="lg:col-span-5 rounded-2xl bg-fedex-purple text-white p-6 sm:p-9 flex flex-col justify-between min-h-[320px] sm:min-h-[360px]"
                >
                  <div>
                    <div className="w-10 h-10 rounded-xl bg-fedex-orange flex items-center justify-center mb-4">
                      <SlidersHorizontal className="w-5 h-5 text-white" aria-hidden="true" />
                    </div>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-white mb-3">
                      Hold, Release & Schedule Control
                    </h3>
                    <p className="text-purple-100 text-sm sm:text-base leading-relaxed">
                      Place any active shipment on hold immediately with customs, clearance, or inspection descriptions—pausing automatic progression until you release it back into transit.
                    </p>
                  </div>

                  <div className="mt-8 pt-5 border-t border-white/15 flex items-center justify-between text-xs font-mono text-purple-100">
                    <span>Auto-Advance Toggle</span>
                    <span className="text-fedex-orange font-bold">Instant Sync</span>
                  </div>
                </motion.div>

                {/* Clean Spec Valuation Card */}
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.4, delay: 0.08 }}
                  className="lg:col-span-5 rounded-2xl bg-[#FAFAFC] border border-slate-200 p-6 sm:p-9 flex flex-col justify-between min-h-[320px] sm:min-h-[360px]"
                >
                  <div>
                    <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center mb-4 text-fedex-purple">
                      <Globe className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-950 mb-3">
                      Multi-Currency & Handling Specs
                    </h3>
                    <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                      Record declared asset values, service fees, dimensions, weights, signature options (Direct, Indirect, Adult), Dry Ice, Hazardous Cargo, Saturday Delivery, and Hold at Location flags.
                    </p>
                  </div>

                  <div className="mt-8 pt-5 border-t border-slate-200 flex flex-wrap gap-2.5 font-mono text-xs font-semibold text-slate-700">
                    <span>USD</span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span>NGN</span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span>EUR</span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span>GBP</span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span>CAD</span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span>AUD</span>
                  </div>
                </motion.div>

                {/* Wide Enclosed Vehicle & Custom Cargo Card */}
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.4, delay: 0.12 }}
                  className="lg:col-span-7 rounded-2xl overflow-hidden border border-slate-200 bg-[#120822] text-white relative min-h-[320px] sm:min-h-[360px] flex flex-col justify-end group"
                >
                  <img
                    src={capabilityVehicleImg}
                    alt="Dark metallic SUV loading onto an aluminum ramp inside an enclosed transport carrier bay"
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover opacity-75 group-hover:scale-[1.02] transition-transform duration-500"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#120822] via-[#120822]/60 to-transparent"
                  />
                  <div className="relative z-10 p-6 sm:p-9 max-w-xl">
                    <div className="w-10 h-10 rounded-xl bg-fedex-orange flex items-center justify-center mb-4">
                      <Car className="w-5 h-5 text-white" aria-hidden="true" />
                    </div>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-white mb-2">
                      Boxes, Pallets, Vehicles & Custom Cargo
                    </h3>
                    <p className="text-slate-200 text-sm sm:text-base leading-relaxed">
                      Dispatch standard parcel boxes, freight pallets, Car / Vehicle transports with model notes, or write in any custom package type and item description when initializing a waybill.
                    </p>
                  </div>
                </motion.div>
              </div>
            </div>
          </section>

          {/* Section 4: Editorial Onboarding Sequence */}
          <section id="workflow" className="py-16 sm:py-20 lg:py-24 bg-[#FAFAFC] border-y border-slate-200/80">
            <div className="max-w-7xl mx-auto px-4 sm:px-8">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4 }}
                className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 sm:mb-14"
              >
                <div className="max-w-2xl">
                  <p className="text-xs font-semibold text-fedex-orange tracking-wide mb-2.5">
                    Account Activation
                  </p>
                  <h2
                    className="font-display font-extrabold text-slate-950 tracking-[-0.025em] leading-tight"
                    style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', textWrap: 'balance' }}
                  >
                    Verified Onboarding Before First Dispatch
                  </h2>
                </div>
                <p className="text-slate-600 text-sm sm:text-base max-w-md leading-relaxed">
                  Every new registration passes administrator verification and monthly plan activation before shipment creation opens.
                </p>
              </motion.div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6">
                {WORKFLOW_STEPS.map((step, index) => (
                  <motion.div
                    key={step.number}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.35, delay: index * 0.06 }}
                    className="pt-5 border-t border-slate-300 flex flex-col justify-between"
                  >
                    <div>
                      <span className="font-mono text-2xl font-bold text-fedex-orange tabular-nums block mb-3">
                        {step.number}
                      </span>
                      <h3 className="font-display text-lg font-bold text-slate-950 mb-2">
                        {step.title}
                      </h3>
                      <p className="text-slate-600 text-sm leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* Section 5: Membership Pricing (₦5,000 / Month) */}
          <section id="pricing" className="py-16 sm:py-20 lg:py-24 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-8">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4 }}
                className="max-w-2xl mx-auto text-center mb-12"
              >
                <p className="text-xs font-semibold text-fedex-purple tracking-wide mb-2.5">
                  Dispatcher Membership
                </p>
                <h2
                  className="font-display font-extrabold text-slate-950 tracking-[-0.025em] leading-tight mb-3.5"
                  style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', textWrap: 'balance' }}
                >
                  One Flat Rate for Full Dispatch Operations
                </h2>
                <p className="text-slate-600 text-base sm:text-lg leading-relaxed">
                  Full waybill generation, 8-stage routing, and hold controls under one transparent monthly subscription.
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45 }}
                className="max-w-5xl mx-auto rounded-2xl overflow-hidden border border-slate-200 grid grid-cols-1 lg:grid-cols-12"
              >
                {/* Royal Purple Price Panel */}
                <div className="lg:col-span-5 bg-fedex-purple text-white p-7 sm:p-10 flex flex-col justify-between">
                  <div>
                    <p className="text-xs font-semibold text-purple-200 tracking-wide mb-4">
                      Monthly Portal Plan
                    </p>
                    <div className="flex items-baseline gap-2 mb-4">
                      <span className="font-mono text-4xl sm:text-5xl font-bold tracking-tight tabular-nums text-white">
                        ₦5,000
                      </span>
                      <span className="text-purple-200 text-sm font-medium">
                        / month
                      </span>
                    </div>
                    <p className="text-purple-100 text-sm leading-relaxed mb-8">
                      Covers shipment creation, route generation, custom cargo manifests, and live customer tracking sync. Renew monthly via WhatsApp receipt confirmation.
                    </p>
                  </div>

                  <div className="space-y-3">
                    <button
                      type="button"
                      onClick={() => navigateToAuth('signup')}
                      className="w-full min-h-[46px] bg-fedex-orange hover:bg-[#e55a00] text-white font-semibold py-3 px-5 rounded-xl transition-all duration-150 active:scale-[0.98] flex items-center justify-center gap-2 text-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <span>Sign Up Now</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>

                    <a
                      href={WHATSAPP_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full min-h-[44px] bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold py-2.5 px-5 rounded-xl transition-colors flex items-center justify-center gap-2 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <MessageCircle className="w-4 h-4 text-emerald-300 shrink-0" aria-hidden="true" />
                      <span>WhatsApp Support (+234 701 834 6110)</span>
                    </a>
                  </div>
                </div>

                {/* Specification Checklist Panel */}
                <div className="lg:col-span-7 bg-[#FAFAFC] p-7 sm:p-10 flex flex-col justify-between">
                  <div>
                    <h3 className="font-display font-bold text-slate-950 text-xl mb-2">
                      Included in Every Monthly Subscription
                    </h3>
                    <p className="text-slate-500 text-sm mb-6">
                      Activated upon administrator approval and payment confirmation.
                    </p>

                    <ul className="space-y-3.5">
                      {PLAN_FEATURES.map((feature) => (
                        <li key={feature} className="flex items-start gap-3">
                          <span className="w-5 h-5 rounded-md bg-fedex-purple/10 text-fedex-purple flex items-center justify-center shrink-0 mt-0.5">
                            <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />
                          </span>
                          <span className="text-slate-700 text-sm font-medium leading-relaxed">
                            {feature}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8 pt-5 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-600">
                    <span className="flex items-center gap-2 font-medium text-slate-800">
                      <UserCheck className="w-4 h-4 text-fedex-purple shrink-0" aria-hidden="true" />
                      Administrator Approval Required
                    </span>
                    <span className="font-mono text-slate-500 tabular-nums">
                      30-Day Billing Cycle
                    </span>
                  </div>
                </div>
              </motion.div>
            </div>
          </section>

          {/* Section 6: Portal Access (Sign In & Sign Up Auth Gateway) */}
          <section
            id="portal-access"
            className="py-16 sm:py-20 lg:py-24 bg-[#120822] text-white relative overflow-hidden"
          >
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(circle_at_75%_25%,rgba(77,20,140,0.45),transparent_55%),radial-gradient(circle_at_20%_80%,rgba(255,102,0,0.12),transparent_45%)] pointer-events-none"
            />

            <div className="max-w-7xl mx-auto px-4 sm:px-8 relative z-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4 }}
                  className="lg:col-span-6 space-y-6"
                >
                  <p className="text-xs font-semibold text-fedex-orange tracking-wide">
                    Portal Access
                  </p>
                  <h2
                    className="font-display font-extrabold text-white tracking-[-0.025em] leading-tight"
                    style={{ fontSize: 'clamp(1.75rem, 3vw, 2.65rem)', textWrap: 'balance' }}
                  >
                    Sign In or Register Your Dispatcher Account
                  </h2>
                  <p className="text-slate-300 text-base leading-relaxed max-w-xl">
                    Approved operators can sign in right away to create and update shipments. New applicants can switch to Sign Up—every new account remains gated in Pending Approval until cleared by your administrator.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <div className="bg-white/5 border border-white/12 rounded-xl p-5">
                      <Clock className="w-5 h-5 text-fedex-orange mb-3" aria-hidden="true" />
                      <h3 className="font-display font-bold text-white text-sm mb-1">
                        Pending Approval Gate
                      </h3>
                      <p className="text-slate-300 text-xs leading-relaxed">
                        Sign-ups cannot generate tracking numbers or shipments until account clearance is approved.
                      </p>
                    </div>
                    <div className="bg-white/5 border border-white/12 rounded-xl p-5">
                      <Layers className="w-5 h-5 text-purple-300 mb-3" aria-hidden="true" />
                      <h3 className="font-display font-bold text-white text-sm mb-1">
                        ₦5,000 Monthly Activation
                      </h3>
                      <p className="text-slate-300 text-xs leading-relaxed">
                        Monthly subscriptions are enforced across both the portal UI and database rules.
                      </p>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4, delay: 0.06 }}
                  className="lg:col-span-6 flex justify-center lg:justify-end"
                >
                  <div className="w-full max-w-md">
                    <AuthGateway
                      embedded
                      mode={authMode}
                      onModeChange={setAuthMode}
                      onLogin={onLogin}
                    />
                  </div>
                </motion.div>
              </div>
            </div>
          </section>
        </main>

        {/* Quiet Footer */}
        <footer className="bg-[#0B0616] text-slate-400 border-t border-white/10 py-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <span className="font-display font-bold text-sm text-white flex items-center gap-2">
                <Package className="w-4 h-4 text-fedex-orange" aria-hidden="true" />
                <span>Global Dispatch</span>
              </span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="text-xs text-slate-400">
                Express Logistics & Shipment Portal
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium">
              <a href="#routing" className="hover:text-white transition-colors">
                Routing
              </a>
              <a href="#capabilities" className="hover:text-white transition-colors">
                Capabilities
              </a>
              <a href="#workflow" className="hover:text-white transition-colors">
                Workflow
              </a>
              <a href="#pricing" className="hover:text-white transition-colors">
                ₦5,000 Plan
              </a>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-300 hover:text-emerald-200 transition-colors flex items-center gap-1.5"
              >
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>WhatsApp Support (+234 701 834 6110)</span>
              </a>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
