import React, { useState } from 'react';
import {
  Check,
  ShieldCheck,
  CreditCard,
  Zap,
  Lock,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

interface SubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTier: 'free' | 'pro' | 'vip';
  onSelectTier: (tier: 'free' | 'pro' | 'vip') => void;
}

export const SubscriptionModal: React.FC<SubscriptionModalProps> = ({
  isOpen,
  onClose,
  currentTier,
  onSelectTier,
}) => {
  const [selectedPlan, setSelectedPlan] = useState<'free' | 'pro' | 'vip'>(currentTier);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [successNotice, setSuccessNotice] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleConfirmPlan = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      onSelectTier(selectedPlan);
      setSuccessNotice(true);
      setTimeout(() => {
        setSuccessNotice(false);
        onClose();
      }, 1500);
    }, 1000);
  };

  const plans = [
    {
      id: 'free' as const,
      name: 'Free Creator',
      price: '$0',
      period: '/month',
      description: 'Standard drag-and-drop design tools & community discovery.',
      features: [
        'Up to 10 active canvas projects',
        'Standard PNG / JPG 1x export',
        'Basic document scanner filters',
        'Public Reddit-style feed access',
        'Cloud storage (1 GB)',
      ],
    },
    {
      id: 'pro' as const,
      name: 'Pro Creator',
      price: '$9.99',
      period: '/month',
      popular: true,
      description: 'Full creative power with high-res exports and creator monetization.',
      features: [
        'Unlimited vector canvas projects',
        'Ultra-HD 4K (300 DPI) & PDF / SVG export',
        'Advanced optical OCR text extraction',
        'Generative AI background remover',
        'Direct subscriber payouts & tipping',
        'Cross-device sync (Web, iOS, Android)',
      ],
    },
    {
      id: 'vip' as const,
      name: 'VIP Studio',
      price: '$24.99',
      period: '/month',
      description: 'Maximum studio capabilities, zero platform commission & custom domains.',
      features: [
        'Everything in Pro tier',
        '0% platform commission on tips & unlocks',
        'End-to-End hardware-level encryption vault',
        'Priority AI model synthesis queue',
        'Custom creator club URL & branding',
        'Dedicated team collaboration seats (up to 10)',
      ],
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl max-w-4xl w-full p-6 sm:p-8 space-y-6 shadow-2xl relative">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs text-neutral-400">
              <span>Subscription Engine</span>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-400 flex items-center gap-1 font-mono text-[11px]">
                <ShieldCheck className="w-3.5 h-3.5" /> Mercado Pago 256-bit SSL
              </span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-neutral-100 mt-1">
              Choose Your Creator & Design Plan
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-neutral-200 text-lg leading-none"
          >
            ✕
          </button>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {plans.map((plan) => {
            const isSelected = selectedPlan === plan.id;
            return (
              <div
                key={plan.id}
                onClick={() => setSelectedPlan(plan.id)}
                className={`p-5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-neutral-850 border-indigo-500 ring-2 ring-indigo-500/30'
                    : 'bg-neutral-950/60 border-neutral-800 hover:border-neutral-700'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-neutral-100">{plan.name}</span>
                    {plan.popular && (
                      <span className="text-[10px] font-mono uppercase bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 px-2 py-0.5 rounded">
                        Popular
                      </span>
                    )}
                  </div>
                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-2xl font-bold font-mono text-neutral-100">
                      {plan.price}
                    </span>
                    <span className="text-xs text-neutral-400">{plan.period}</span>
                  </div>
                  <p className="text-xs text-neutral-400 mt-2 min-h-8">{plan.description}</p>

                  <div className="mt-4 pt-4 border-t border-neutral-800 space-y-2">
                    {plan.features.map((feat, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-xs text-neutral-300">
                        <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-3">
                  {plan.id === 'pro' ? (
                    <a
                      href="https://mpago.la/1txSZtW"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectTier('pro');
                      }}
                      className="block w-full py-2 text-center text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
                    >
                      {currentTier === 'pro' ? 'Current Plan' : 'Select Pro Creator'}
                    </a>
                  ) : plan.id === 'vip' ? (
                    <a
                      href="https://mpago.la/1TmooqG"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectTier('vip');
                      }}
                      className="block w-full py-2 text-center text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
                    >
                      {currentTier === 'vip' ? 'Current Plan' : 'Select VIP Studio'}
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSelectTier('free')}
                      className={`w-full py-2 text-xs font-semibold rounded-lg transition-colors ${
                        isSelected
                          ? 'bg-indigo-600 text-white'
                          : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
                      }`}
                    >
                      {currentTier === 'free' ? 'Current Plan' : `Select ${plan.name}`}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Payout & Payment Method Bar */}
        <div className="p-4 bg-neutral-950 border border-neutral-800 rounded-xl space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-neutral-900 border border-neutral-800 rounded-lg text-emerald-400">
                <CreditCard className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-semibold text-neutral-200">
                  Mercado Pago Direct Payouts & Global Card Processing
                </div>
                <div className="text-[11px] text-neutral-400 mt-0.5">
                  Secure checkout powered by Mercado Pago.
                </div>
              </div>
            </div>

            {selectedPlan === 'pro' ? (
              <a
                href="https://mpago.la/1txSZtW"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onSelectTier('pro')}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-2 shadow-md shrink-0 text-center"
              >
                Pay Pro Creator via Mercado Pago
              </a>
            ) : selectedPlan === 'vip' ? (
              <a
                href="https://mpago.la/1TmooqG"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onSelectTier('vip')}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-2 shadow-md shrink-0 text-center"
              >
                Pay VIP Studio via Mercado Pago
              </a>
            ) : (
              <button
                onClick={handleConfirmPlan}
                disabled={isProcessing}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-2 shadow-md shrink-0"
              >
                {isProcessing ? 'Processing...' : `Switch to ${selectedPlan.toUpperCase()} Plan`}
              </button>
            )}
          </div>

          <div className="text-[11px] text-amber-400/90 font-medium bg-amber-950/40 border border-amber-800/50 p-2.5 rounded-lg">
            Nota importante: Al suscribirse y completar el pago en Mercado Pago, se confirma la activación del plan. La activación no es automática ni inmediata.
          </div>
        </div>

        {successNotice && (
          <div className="bg-emerald-950 border border-emerald-800 text-emerald-300 text-xs p-3 rounded-lg text-center font-medium">
            Plan updated successfully! Your account permissions and analytics have refreshed.
          </div>
        )}
      </div>
    </div>
  );
};
