'use client';

import { useState } from 'react';
import {
  Percent,
  DollarSign,
  ShieldCheck,
  TrendingDown,
  Sparkles,
  ArrowRight,
  Save,
  Calculator,
} from 'lucide-react';
import { TopBar } from '@/shared/ui/topbar';
import { Card } from '@/shared/ui/card';
import { Button } from '@/shared/ui/button';
import { errorMessage } from '@/shared/lib/error-message';
import { toast } from '@/shared/lib/toast';
import {
  useCommissionConfig,
  useUpdateCommissionConfig,
  useSetProviderCommission,
} from '@/features/commissions/hooks/use-commissions';
import { useServiceProviders } from '@/features/services/hooks/use-services';

export default function CommissionsPage() {
  const { data: config, isLoading } = useCommissionConfig();
  const { data: providers = [] } = useServiceProviders();
  const updateConfigMut = useUpdateCommissionConfig();
  const setProviderMut = useSetProviderCommission();

  const [defaultRate, setDefaultRate] = useState<number>(10);
  const [topRate, setTopRate] = useState<number>(5);
  const [movingRate, setMovingRate] = useState<number>(10);
  const [cleaningRate, setCleaningRate] = useState<number>(8);
  const [storageRate, setStorageRate] = useState<number>(10);
  const [daycareRate, setDaycareRate] = useState<number>(5);
  const [schoolRate, setSchoolRate] = useState<number>(5);
  const [description, setDescription] = useState<string>('');

  // Provider override state
  const [selectedProviderId, setSelectedProviderId] = useState<string>('');
  const [customOverrideRate, setCustomOverrideRate] = useState<string>('');
  const [isTopPerformer, setIsTopPerformer] = useState<boolean>(false);

  // Calculator state
  const [calcAmount, setCalcAmount] = useState<number>(250);
  const [calcRate, setCalcRate] = useState<number>(10);

  // Sync form state from server data during render (not in an effect):
  // React re-renders immediately when state is set while rendering.
  const [syncedConfig, setSyncedConfig] = useState<typeof config>(undefined);
  if (config && config !== syncedConfig) {
    setSyncedConfig(config);
    // ?? not ||: a real 0% must stay 0%.
    setDefaultRate(Number(config.defaultCommissionRate ?? 10));
    setTopRate(Number(config.topPerformingCommissionRate ?? 5));
    setDescription(config.description || '');
    const cats = config.categoryRates || {};
    if (cats.moving !== undefined) setMovingRate(cats.moving);
    if (cats.cleaning !== undefined) setCleaningRate(cats.cleaning);
    if (cats.storage !== undefined) setStorageRate(cats.storage);
    if (cats.daycare !== undefined) setDaycareRate(cats.daycare);
    if (cats.school !== undefined) setSchoolRate(cats.school);
  }

  const [syncedProvider, setSyncedProvider] = useState<{
    id: string;
    providers: typeof providers;
  } | null>(null);
  if (
    selectedProviderId &&
    (syncedProvider?.id !== selectedProviderId || syncedProvider.providers !== providers)
  ) {
    setSyncedProvider({ id: selectedProviderId, providers });
    const p = providers.find((item) => item.id === selectedProviderId);
    if (p) {
      setCustomOverrideRate(
        p.commissionRateOverride != null ? String(p.commissionRateOverride) : '',
      );
      setIsTopPerformer(Boolean(p.isTopPerforming));
    }
  }

  async function handleSaveGlobal(e: React.FormEvent) {
    e.preventDefault();
    try {
      await updateConfigMut.mutateAsync({
        defaultCommissionRate: Number(defaultRate),
        topPerformingCommissionRate: Number(topRate),
        categoryRates: {
          moving: Number(movingRate),
          cleaning: Number(cleaningRate),
          storage: Number(storageRate),
          daycare: Number(daycareRate),
          school: Number(schoolRate),
        },
        description,
      });
      toast.success('Commission configurations updated successfully');
    } catch (err) {
      toast.error('Failed to update config', errorMessage(err));
    }
  }

  async function handleSaveProviderOverride(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedProviderId) {
      toast.error('Select a service provider first');
      return;
    }
    try {
      const rateOverride =
        customOverrideRate.trim() === '' ? null : Number(customOverrideRate);
      await setProviderMut.mutateAsync({
        providerId: selectedProviderId,
        dto: {
          rateOverride,
          isTopPerforming: isTopPerformer,
        },
      });
      toast.success('Provider commission settings updated');
    } catch {
      toast.error('Failed to save provider commission override');
    }
  }

  const calcFee = Math.round(calcAmount * (calcRate / 100) * 100) / 100;
  const calcProviderNet = Math.round((calcAmount - calcFee) * 100) / 100;

  return (
    <div className="flex-1 p-6 lg:p-8">
      <TopBar title="Stripe Commission & Payout Management" />
      <div className="mb-4">
        <p className="text-sm text-text-muted">
          Dynamically configure platform commissions, reduced rates for top performers, and provider-specific tiers.
        </p>
      </div>

      {/* Highlights */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="p-5 border-l-4 border-l-navy">
          <p className="text-xs font-bold uppercase text-text-muted">Standard Platform Take-Rate</p>
          <p className="mt-2 text-3xl font-black text-navy">{defaultRate}%</p>
          <p className="mt-1 text-xs text-text-muted">Applied by default across new transactions</p>
        </Card>
        <Card className="p-5 border-l-4 border-l-amber-500">
          <p className="text-xs font-bold uppercase text-text-muted">Top-Performer Take-Rate</p>
          <p className="mt-2 text-3xl font-black text-amber-600">{topRate}%</p>
          <p className="mt-1 text-xs text-text-muted">Incentive discount for verified top providers</p>
        </Card>
        <Card className="p-5 border-l-4 border-l-emerald-500">
          <p className="text-xs font-bold uppercase text-text-muted">Stripe Payout Model</p>
          <p className="mt-2 text-lg font-black text-emerald-700">Split & Transfer</p>
          <p className="mt-1 text-xs text-text-muted">Platform fee deducted instantly at checkout</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left column: Global & Category Rates */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6">
            <h3 className="text-base font-bold text-navy flex items-center gap-2">
              <Percent className="h-5 w-5 text-gold" />
              Global & Category Commission Settings
            </h3>
            <p className="mt-1 text-xs text-text-muted">
              Configure baseline rates. These take effect immediately on all new military marketplace bookings.
            </p>

            <form onSubmit={handleSaveGlobal} className="mt-6 space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase text-navy">
                    Default Commission Percentage (%)
                  </label>
                  <div className="relative mt-1">
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="100"
                      value={defaultRate}
                      onChange={(e) => setDefaultRate(parseFloat(e.target.value))}
                      className="w-full rounded-control border border-border-subtle p-2.5 text-sm font-semibold pr-8"
                      required
                    />
                    <span className="absolute right-3 top-2.5 text-sm text-text-muted">%</span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-navy">
                    Top-Performing Provider Rate (%)
                  </label>
                  <div className="relative mt-1">
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="100"
                      value={topRate}
                      onChange={(e) => setTopRate(parseFloat(e.target.value))}
                      className="w-full rounded-control border border-border-subtle p-2.5 text-sm font-semibold pr-8"
                      required
                    />
                    <span className="absolute right-3 top-2.5 text-sm text-text-muted">%</span>
                  </div>
                </div>
              </div>

              <div className="border-t border-border-subtle pt-4">
                <h4 className="text-xs font-bold uppercase text-navy mb-3">
                  Category-Specific Standard Rates (%)
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-text-muted">Moving Companies</label>
                    <input
                      type="number"
                      step="0.1"
                      value={movingRate}
                      onChange={(e) => setMovingRate(parseFloat(e.target.value))}
                      className="mt-1 w-full rounded-control border border-border-subtle p-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-text-muted">Cleaning Services</label>
                    <input
                      type="number"
                      step="0.1"
                      value={cleaningRate}
                      onChange={(e) => setCleaningRate(parseFloat(e.target.value))}
                      className="mt-1 w-full rounded-control border border-border-subtle p-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-text-muted">Storage Facilities</label>
                    <input
                      type="number"
                      step="0.1"
                      value={storageRate}
                      onChange={(e) => setStorageRate(parseFloat(e.target.value))}
                      className="mt-1 w-full rounded-control border border-border-subtle p-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-text-muted">Daycare Centers</label>
                    <input
                      type="number"
                      step="0.1"
                      value={daycareRate}
                      onChange={(e) => setDaycareRate(parseFloat(e.target.value))}
                      className="mt-1 w-full rounded-control border border-border-subtle p-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-text-muted">Schools / Tutoring</label>
                    <input
                      type="number"
                      step="0.1"
                      value={schoolRate}
                      onChange={(e) => setSchoolRate(parseFloat(e.target.value))}
                      className="mt-1 w-full rounded-control border border-border-subtle p-2 text-sm"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-navy">
                  Policy Notes / Regulatory Disclosures
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={2}
                  className="mt-1 w-full rounded-control border border-border-subtle p-2.5 text-xs text-navy"
                  placeholder="e.g. Complies with applicable payment processing regulations and Servicemembers protections."
                />
              </div>

              <div className="flex justify-end">
                <Button
                  type="submit"
                  disabled={updateConfigMut.isPending}
                  className="bg-gold text-navy font-bold hover:bg-gold/90"
                >
                  <Save className="mr-2 h-4 w-4" />
                  {updateConfigMut.isPending ? 'Saving...' : 'Save Commission Settings'}
                </Button>
              </div>
            </form>
          </Card>

          {/* Provider Specific Overrides */}
          <Card className="p-6">
            <h3 className="text-base font-bold text-navy flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-amber-500" />
              Provider-Specific Custom Rates & Top-Performer Tiers
            </h3>
            <p className="mt-1 text-xs text-text-muted">
              Grant custom negotiated rates or designate top-performing status to lower commission fees for premier providers.
            </p>

            <form onSubmit={handleSaveProviderOverride} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-navy">
                  Select Service Provider
                </label>
                <select
                  value={selectedProviderId}
                  onChange={(e) => setSelectedProviderId(e.target.value)}
                  className="mt-1 w-full rounded-control border border-border-subtle p-2.5 text-sm"
                  required
                >
                  <option value="">-- Choose Provider --</option>
                  {providers.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.businessName} ({p.category}) - Current: {p.commissionRateOverride != null ? `${p.commissionRateOverride}% (custom)` : p.isTopPerforming ? `${topRate}% (top performer)` : 'Category default'}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <div>
                  <label className="block text-xs font-bold uppercase text-navy">
                    Custom Commission Rate Override (%)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="100"
                    placeholder="Leave blank for category default"
                    value={customOverrideRate}
                    onChange={(e) => setCustomOverrideRate(e.target.value)}
                    className="mt-1 w-full rounded-control border border-border-subtle p-2 text-sm"
                  />
                  <p className="mt-1 text-[11px] text-text-muted">
                    Empty value resets to category/global rate
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-4">
                  <input
                    type="checkbox"
                    id="topPerfCheckbox"
                    checked={isTopPerformer}
                    onChange={(e) => setIsTopPerformer(e.target.checked)}
                    className="h-4 w-4 rounded border-border-subtle text-gold focus:ring-gold"
                  />
                  <label htmlFor="topPerfCheckbox" className="text-xs font-semibold text-navy">
                    Top-Performing Provider (Eligible for {topRate}% rate)
                  </label>
                </div>
              </div>

              <div className="flex justify-end">
                <Button
                  type="submit"
                  disabled={setProviderMut.isPending || !selectedProviderId}
                  className="bg-navy text-white text-xs hover:bg-navy/90"
                >
                  Apply Provider Rate Update
                </Button>
              </div>
            </form>
          </Card>
        </div>

        {/* Right column: Interactive Simulation Calculator */}
        <div className="space-y-6">
          <Card className="p-6 bg-surface-muted/20 border border-border-subtle">
            <h3 className="text-base font-bold text-navy flex items-center gap-2">
              <Calculator className="h-5 w-5 text-navy" />
              Commission Simulator
            </h3>
            <p className="mt-1 text-xs text-text-muted">
              Live calculation of customer checkout, platform deduction, and provider net payout.
            </p>

            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-navy">Customer Payment ($ USD)</label>
                <input
                  type="number"
                  step="10"
                  value={calcAmount}
                  onChange={(e) => setCalcAmount(parseFloat(e.target.value) || 0)}
                  className="mt-1 w-full rounded-control border border-border-subtle p-2 text-sm bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-navy">Applied Commission Rate (%)</label>
                <div className="flex gap-2 mt-1">
                  {[5, 8, 10, 12, 15].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setCalcRate(r)}
                      className={`flex-1 rounded py-1 text-xs font-bold ${
                        calcRate === r
                          ? 'bg-navy text-white'
                          : 'bg-white border border-border-subtle text-text-muted hover:bg-surface-muted'
                      }`}
                    >
                      {r}%
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 rounded-lg bg-white p-4 border border-border-subtle space-y-3">
                <div className="flex justify-between text-xs">
                  <span className="text-text-muted">Gross Transaction:</span>
                  <span className="font-bold text-navy">${calcAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-xs text-rose-600">
                  <span>Platform Commission ({calcRate}%):</span>
                  <span className="font-bold">-${calcFee.toFixed(2)}</span>
                </div>
                <div className="border-t border-border-subtle pt-2 flex justify-between text-sm">
                  <span className="font-bold text-emerald-700">Service Provider Payout:</span>
                  <span className="font-black text-emerald-700">${calcProviderNet.toFixed(2)}</span>
                </div>
              </div>

              <p className="text-[11px] text-text-muted leading-relaxed">
                Stripe handles instant payment collection and routes the platform take-rate to the HouseOps balance, transferring the remainder directly to the verified provider&apos;s account.
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
