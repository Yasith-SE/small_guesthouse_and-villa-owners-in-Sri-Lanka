import { useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import type { VillaProfile } from '../types';
import { VILLA_PRESETS } from '../data/seed';
import { PhotoFrame } from './PhotoFrame';

interface VillaScreenProps {
  villa: VillaProfile;
  onUpdateVilla: (next: VillaProfile) => void;
  onApplyPreset: (preset: VillaProfile) => void;
}

export function VillaScreen({ villa, onUpdateVilla, onApplyPreset }: VillaScreenProps) {
  const [copiedCard, setCopiedCard] = useState(false);

  function setField<K extends keyof VillaProfile>(key: K, value: VillaProfile[K]) {
    onUpdateVilla({ ...villa, [key]: value });
  }

  const welcomeSummary = [
    `Ayubowan! Welcome to *${villa.villaName}*`,
    `Address: ${villa.address}`,
    `Check-in: *${villa.checkIn}* · Check-out: *${villa.checkOut}*`,
    `Gate code: *${villa.gateCode}*`,
    `Wi-Fi: *${villa.wifiName}* / Password: *${villa.wifiPassword}*`,
    `Breakfast: *${villa.breakfastHours}*`,
  ].join('\n');

  async function handleCopyCard() {
    try {
      await navigator.clipboard.writeText(welcomeSummary);
      setCopiedCard(true);
      window.setTimeout(() => setCopiedCard(false), 1800);
    } catch {
      setCopiedCard(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Hero Banner with Presets */}
      <section className="rounded-3xl border border-[#DCE2DA] bg-white overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 relative min-h-[210px] lg:min-h-[240px]">
            <PhotoFrame
              src={villa.heroImage}
              alt={villa.villaName}
              className="h-full w-full lg:absolute lg:inset-0"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#16261E]/75 via-[#16261E]/20 to-transparent" />
            <div className="absolute bottom-4 left-5 right-5 text-white">
              <p className="text-xs font-medium text-white/90">{villa.location}</p>
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl mt-0.5">
                {villa.villaName}
              </h1>
            </div>
          </div>

          <div className="lg:col-span-7 p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#52635A]">
                Hosted by {villa.hostName}
                <span aria-hidden="true" className="mx-2">·</span>
                <span className="font-mono tabular-nums">{villa.hostPhone}</span>
              </p>
              <p className="text-sm text-[#314239] leading-relaxed max-w-xl">
                Update any detail below once and every WhatsApp auto-reply and quick copy updates right away — no hunting through old chats when your Wi-Fi password changes.
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium text-[#52635A]">Switch sample villa preset</p>
              <div className="flex flex-wrap gap-2">
                {VILLA_PRESETS.map((preset) => {
                  const active = villa.id === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onApplyPreset(preset)}
                      className={`min-h-[44px] px-4 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#1D6F4E] text-white'
                          : 'bg-[#F6F7F4] border border-[#DCE2DA] text-[#16261E] hover:border-[#1D6F4E]'
                      }`}
                    >
                      {preset.villaName}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Editable Form */}
        <div className="lg:col-span-8 rounded-3xl border border-[#DCE2DA] bg-white p-5 sm:p-6 space-y-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-semibold text-[#16261E]">Property details</h2>
            <button
              type="button"
              onClick={() => onApplyPreset(VILLA_PRESETS[0])}
              className="min-h-[40px] px-3.5 rounded-xl bg-[#F6F7F4] text-xs font-medium text-[#52635A] hover:text-[#16261E] flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset sample</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FieldInput
              label="Villa or guesthouse name"
              value={villa.villaName}
              onChange={(v) => setField('villaName', v)}
            />
            <FieldInput
              label="Host name"
              value={villa.hostName}
              onChange={(v) => setField('hostName', v)}
            />
            <FieldInput
              label="Town & area"
              value={villa.location}
              onChange={(v) => setField('location', v)}
            />
            <FieldInput
              label="Host WhatsApp / phone"
              value={villa.hostPhone}
              mono
              onChange={(v) => setField('hostPhone', v)}
            />
            <div className="sm:col-span-2">
              <FieldInput
                label="Full street address"
                value={villa.address}
                onChange={(v) => setField('address', v)}
              />
            </div>
          </div>

          <div className="pt-5 border-t border-[#EEF1EC] space-y-4">
            <h3 className="text-base font-semibold text-[#16261E]">Access, Wi-Fi & check-in</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FieldInput
                label="Check-in time"
                value={villa.checkIn}
                mono
                onChange={(v) => setField('checkIn', v)}
              />
              <FieldInput
                label="Check-out time"
                value={villa.checkOut}
                mono
                onChange={(v) => setField('checkOut', v)}
              />
              <FieldInput
                label="Wi-Fi network name"
                value={villa.wifiName}
                mono
                onChange={(v) => setField('wifiName', v)}
              />
              <FieldInput
                label="Wi-Fi password"
                value={villa.wifiPassword}
                mono
                onChange={(v) => setField('wifiPassword', v)}
              />
              <FieldInput
                label="Gate / door code"
                value={villa.gateCode}
                mono
                onChange={(v) => setField('gateCode', v)}
              />
              <FieldInput
                label="Breakfast hours"
                value={villa.breakfastHours}
                mono
                onChange={(v) => setField('breakfastHours', v)}
              />
              <div className="sm:col-span-2">
                <FieldInput
                  label="Keybox location"
                  value={villa.keyboxLocation}
                  onChange={(v) => setField('keyboxLocation', v)}
                />
              </div>
              <div className="sm:col-span-2">
                <FieldArea
                  label="Early check-in & luggage note"
                  value={villa.earlyCheckInNote}
                  onChange={(v) => setField('earlyCheckInNote', v)}
                />
              </div>
            </div>
          </div>

          <div className="pt-5 border-t border-[#EEF1EC] space-y-4">
            <h3 className="text-base font-semibold text-[#16261E]">Breakfast & local notes</h3>
            <div className="grid grid-cols-1 gap-4">
              <FieldArea
                label="Breakfast menu note"
                value={villa.breakfastDetails}
                onChange={(v) => setField('breakfastDetails', v)}
              />
              <FieldArea
                label="Tuk-tuk & station tip"
                value={villa.tukTukTip}
                onChange={(v) => setField('tukTukTip', v)}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FieldInput
                  label="Quiet hours"
                  value={villa.quietHours}
                  mono
                  onChange={(v) => setField('quietHours', v)}
                />
                <FieldInput
                  label="Local help / pharmacy note"
                  value={villa.emergencyNote}
                  onChange={(v) => setField('emergencyNote', v)}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Live Welcome Card Preview */}
        <aside className="lg:col-span-4 rounded-3xl border border-[#DCE2DA] bg-white p-5 sm:p-6 space-y-4 lg:sticky lg:top-24">
          <div>
            <p className="text-xs font-medium text-[#52635A]">Auto-saved on this device</p>
            <h2 className="text-lg font-semibold text-[#16261E] mt-0.5">
              Guest welcome card
            </h2>
          </div>

          <div className="whatsapp-wallpaper rounded-2xl p-4">
            <div className="rounded-2xl rounded-tr-sm bg-[#D9FDD3] p-4 text-sm leading-relaxed text-[#16261E] whitespace-pre-line shadow-xs">
              {welcomeSummary.replace(/\*/g, '')}
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopyCard}
            className="min-h-[48px] w-full rounded-2xl bg-[#1D6F4E] text-white text-sm font-semibold hover:bg-[#15553B] transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            {copiedCard ? (
              <>
                <Check className="h-4 w-4" />
                <span>Welcome Card Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                <span>Copy Welcome Card</span>
              </>
            )}
          </button>
        </aside>
      </div>
    </div>
  );
}

function FieldInput({
  label,
  value,
  onChange,
  mono = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  mono?: boolean;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-[#52635A] mb-1.5">{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`min-h-[46px] w-full rounded-xl border border-[#DCE2DA] bg-[#F6F7F4] px-3.5 text-sm text-[#16261E] focus:border-[#1D6F4E] focus:bg-white focus:outline-none ${
          mono ? 'font-mono tabular-nums' : ''
        }`}
      />
    </div>
  );
}

function FieldArea({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-[#52635A] mb-1.5">{label}</label>
      <textarea
        rows={2}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-[#DCE2DA] bg-[#F6F7F4] p-3.5 text-sm leading-relaxed text-[#16261E] focus:border-[#1D6F4E] focus:bg-white focus:outline-none resize-none"
      />
    </div>
  );
}
