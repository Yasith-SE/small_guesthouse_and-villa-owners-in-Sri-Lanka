import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Download,
  RotateCw,
  Save,
  SunMedium,
  Trash2,
  Upload,
} from 'lucide-react';
import type { VillaPhoto } from '../types';
import { PhotoFrame } from './PhotoFrame';

interface PhotosScreenProps {
  photos: VillaPhoto[];
  onSaveEditedPhoto: (photo: VillaPhoto) => void;
  onDeletePhoto: (id: string) => void;
}

type CropPreset = '4:3' | '1:1' | '16:9';

export function PhotosScreen({
  photos,
  onSaveEditedPhoto,
  onDeletePhoto,
}: PhotosScreenProps) {
  const [selectedUrl, setSelectedUrl] = useState<string>(photos[0]?.url ?? '');
  const [title, setTitle] = useState<string>(photos[0]?.title ?? 'Arrival Photo');
  const [labelText, setLabelText] = useState('Keybox on right');
  const [labelPosition, setLabelPosition] = useState<'bottom' | 'top'>('bottom');
  const [cropPreset, setCropPreset] = useState<CropPreset>('4:3');
  const [brightness, setBrightness] = useState(105);
  const [contrast, setContrast] = useState(104);
  const [warmth, setWarmth] = useState(10);
  const [rotation, setRotation] = useState(0);
  const [savedNotice, setSavedNotice] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !selectedUrl) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      const targetW = 960;
      const targetH = cropPreset === '1:1' ? 960 : cropPreset === '16:9' ? 540 : 720;
      canvas.width = targetW;
      canvas.height = targetH;

      ctx.clearRect(0, 0, targetW, targetH);
      ctx.fillStyle = '#EEF1EC';
      ctx.fillRect(0, 0, targetW, targetH);

      // Draw rotated image scaled to cover target canvas cleanly
      const swapped = rotation % 180 !== 0;
      const srcW = swapped ? img.naturalHeight : img.naturalWidth;
      const srcH = swapped ? img.naturalWidth : img.naturalHeight;
      const scale = Math.max(targetW / srcW, targetH / srcH);
      const drawW = img.naturalWidth * scale;
      const drawH = img.naturalHeight * scale;

      ctx.save();
      ctx.translate(targetW / 2, targetH / 2);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) sepia(${warmth}%) saturate(${100 + warmth * 0.6}%)`;
      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();

      // Optional clean WhatsApp caption label overlay
      const cleanLabel = labelText.trim();
      if (cleanLabel) {
        const fontSize = cropPreset === '16:9' ? 30 : 34;
        ctx.save();
        ctx.font = `600 ${fontSize}px "DM Sans", sans-serif`;
        const metrics = ctx.measureText(cleanLabel);
        const padX = 28;
        const boxW = Math.min(targetW - 56, metrics.width + padX * 2);
        const boxH = fontSize + 28;
        const x = (targetW - boxW) / 2;
        const y = labelPosition === 'top' ? 32 : targetH - boxH - 32;
        const r = 18;

        ctx.fillStyle = 'rgba(22, 38, 30, 0.82)';
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + boxW - r, y);
        ctx.quadraticCurveTo(x + boxW, y, x + boxW, y + r);
        ctx.lineTo(x + boxW, y + boxH - r);
        ctx.quadraticCurveTo(x + boxW, y + boxH, x + boxW - r, y + boxH);
        ctx.lineTo(x + r, y + boxH);
        ctx.quadraticCurveTo(x, y + boxH, x, y + boxH - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(cleanLabel, targetW / 2, y + boxH / 2 + 1, targetW - 88);
        ctx.restore();
      }
    };
    img.src = selectedUrl;

    return () => {
      cancelled = true;
    };
  }, [selectedUrl, cropPreset, brightness, contrast, warmth, rotation, labelText, labelPosition]);

  function handleSelectPresetPhoto(photo: VillaPhoto) {
    setSelectedUrl(photo.url);
    setTitle(photo.title);
    setRotation(0);
    setBrightness(105);
    setContrast(104);
    setWarmth(10);
  }

  function handleUploadFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSelectedUrl(reader.result);
        setTitle(file.name.replace(/\.[^.]+$/, '') || 'Guest Arrival Photo');
        setRotation(0);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  }

  function handleResetAdjustments() {
    setBrightness(100);
    setContrast(100);
    setWarmth(0);
    setRotation(0);
    setLabelText('');
  }

  function handleSaveToKit() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
    const saved: VillaPhoto = {
      id: `photo-edited-${Date.now()}`,
      title: `${title.trim() || 'Villa Photo'} (Edited)`,
      caption: labelText.trim() || 'Ready to attach in Quick Replies',
      url: dataUrl,
      isEdited: true,
      createdAt: 'Just now',
    };
    onSaveEditedPhoto(saved);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2000);
  }

  function handleDownloadPng() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `${(title || 'villa-photo').toLowerCase().replace(/\s+/g, '-')}.png`;
    link.click();
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <section className="rounded-3xl border border-[#DCE2DA] bg-white p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#52635A] tabular-nums">
              {photos.length} photos in reply kit
              <span aria-hidden="true" className="mx-2">·</span>
              Instant offline editor
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-[#16261E] sm:text-3xl">
              Arrival photos
            </h1>
            <p className="text-sm text-[#52635A] max-w-xl">
              Brighten dark gate shots, crop for WhatsApp, and add a clear pointer label so guests find your entrance or keybox straight away.
            </p>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleUploadFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[48px] px-5 rounded-2xl bg-[#16261E] text-white text-sm font-semibold hover:bg-[#243B30] transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Upload className="h-4 w-4" />
            <span>Upload Photo</span>
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Live Canvas Preview */}
        <section className="lg:col-span-7 rounded-3xl border border-[#DCE2DA] bg-white p-4 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-[#16261E] truncate">{title}</h2>
            <div className="inline-flex rounded-xl bg-[#EEF1EC] p-1 shrink-0">
              {(['4:3', '1:1', '16:9'] as CropPreset[]).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setCropPreset(preset)}
                  className={`min-h-[34px] px-3 rounded-lg text-xs font-mono font-medium transition-colors cursor-pointer ${
                    cropPreset === preset
                      ? 'bg-white text-[#16261E] shadow-xs'
                      : 'text-[#52635A] hover:text-[#16261E]'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-[#F6F7F4] p-2 sm:p-3 flex items-center justify-center">
            <canvas
              ref={canvasRef}
              className="max-h-[440px] w-full object-contain rounded-xl"
              aria-label="Live edited arrival photo preview"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleSaveToKit}
              className="min-h-[48px] flex-1 px-5 rounded-2xl bg-[#1D6F4E] text-white text-sm font-semibold hover:bg-[#15553B] transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              {savedNotice ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>Saved to Reply Kit</span>
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  <span>Save to Reply Kit</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleDownloadPng}
              className="min-h-[48px] px-4 rounded-2xl bg-[#F6F7F4] border border-[#DCE2DA] text-sm font-semibold text-[#16261E] hover:border-[#1D6F4E] transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>Download</span>
            </button>
          </div>
        </section>

        {/* Editing Controls */}
        <aside className="lg:col-span-5 rounded-3xl border border-[#DCE2DA] bg-white p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#16261E]">Adjustments</h2>
            <button
              type="button"
              onClick={handleResetAdjustments}
              className="min-h-[38px] px-3 rounded-xl bg-[#F6F7F4] text-xs font-medium text-[#52635A] hover:text-[#16261E] cursor-pointer"
            >
              Reset
            </button>
          </div>

          <div className="space-y-4">
            <SliderRow
              label="Brightness"
              value={brightness}
              min={70}
              max={145}
              suffix="%"
              onChange={setBrightness}
            />
            <SliderRow
              label="Contrast"
              value={contrast}
              min={75}
              max={145}
              suffix="%"
              onChange={setContrast}
            />
            <SliderRow
              label="Tropical warmth"
              value={warmth}
              min={0}
              max={45}
              suffix="%"
              onChange={setWarmth}
            />
          </div>

          <div className="pt-4 border-t border-[#EEF1EC] space-y-3">
            <label className="block text-xs font-medium text-[#52635A]">
              WhatsApp caption label
            </label>
            <input
              type="text"
              value={labelText}
              onChange={(e) => setLabelText(e.target.value)}
              placeholder="e.g. Gate code 4829# · Keybox on right"
              className="min-h-[46px] w-full rounded-xl border border-[#DCE2DA] bg-[#F6F7F4] px-3.5 text-sm text-[#16261E] focus:border-[#1D6F4E] focus:bg-white focus:outline-none"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLabelPosition('bottom')}
                className={`min-h-[42px] flex-1 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  labelPosition === 'bottom'
                    ? 'bg-[#16261E] text-white'
                    : 'bg-[#F6F7F4] text-[#52635A]'
                }`}
              >
                Label Bottom
              </button>
              <button
                type="button"
                onClick={() => setLabelPosition('top')}
                className={`min-h-[42px] flex-1 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  labelPosition === 'top'
                    ? 'bg-[#16261E] text-white'
                    : 'bg-[#F6F7F4] text-[#52635A]'
                }`}
              >
                Label Top
              </button>
              <button
                type="button"
                onClick={() => setRotation((r) => (r + 90) % 360)}
                className="min-h-[42px] px-3.5 rounded-xl bg-[#F6F7F4] border border-[#DCE2DA] text-xs font-semibold text-[#16261E] flex items-center gap-1.5 hover:border-[#1D6F4E] cursor-pointer"
              >
                <RotateCw className="h-3.5 w-3.5" />
                <span>Rotate</span>
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-[#EEF1EC] flex items-center gap-2 text-xs text-[#52635A]">
            <SunMedium className="h-4 w-4 text-[#9E6316] shrink-0" />
            <span>Tip: Saved photos can be attached directly inside any Quick Reply card.</span>
          </div>
        </aside>
      </div>

      {/* Saved Photo Kit Strip */}
      <section className="rounded-3xl border border-[#DCE2DA] bg-white p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#16261E]">Your photo kit</h2>
          <span className="text-xs font-medium text-[#52635A] tabular-nums">
            Tap any photo to edit
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {photos.map((photo) => {
            const active = selectedUrl === photo.url;
            return (
              <div
                key={photo.id}
                className={`group rounded-2xl border p-2 transition-colors ${
                  active
                    ? 'border-[#1D6F4E] bg-[#E8F2ED]/60'
                    : 'border-[#E2E7E0] bg-[#F6F7F4] hover:border-[#1D6F4E]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleSelectPresetPhoto(photo)}
                  className="w-full text-left cursor-pointer"
                >
                  <PhotoFrame
                    src={photo.url}
                    alt={photo.title}
                    className="aspect-[4/3] w-full rounded-xl"
                  />
                  <p className="mt-2 text-xs font-semibold text-[#16261E] truncate">
                    {photo.title}
                  </p>
                  <p className="text-[11px] text-[#52635A] truncate">
                    {photo.isEdited ? 'Edited copy' : photo.createdAt}
                  </p>
                </button>
                {photo.isEdited && (
                  <button
                    type="button"
                    onClick={() => onDeletePhoto(photo.id)}
                    className="mt-2 min-h-[34px] w-full rounded-lg bg-white border border-[#DCE2DA] text-[11px] font-medium text-[#6E5450] hover:text-[#C04A3D] flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" />
                    <span>Remove</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function SliderRow({
  label,
  value,
  min,
  max,
  suffix,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  suffix: string;
  onChange: (value: number) => void;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-[#52635A]">{label}</span>
        <span className="font-mono tabular-nums text-[#16261E]">
          {value}
          {suffix}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-2 accent-[#1D6F4E] cursor-pointer"
      />
    </div>
  );
}
