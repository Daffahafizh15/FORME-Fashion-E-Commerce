import React, { useState } from 'react';
import { Sparkles, Check, AlertCircle } from 'lucide-react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { aiApi } from '../../services/api';
import { AiSizeRecommendationResponse, FitPreference } from '../../types';

interface SizeAdvisorModalProps {
  isOpen: boolean;
  onClose: () => void;
  productName: string;
  productSlug: string;
  onSelectSize: (size: string) => void;
}

const FIT_OPTIONS: { value: FitPreference; label: string; desc: string }[] = [
  { value: 'SLIM', label: 'Slim Fit', desc: 'Lebih pas di badan' },
  { value: 'REGULAR', label: 'Regular', desc: 'Standar & seimbang' },
  { value: 'OVERSIZED', label: 'Oversized', desc: 'Lebih longgar & santai' },
];

export const SizeAdvisorModal: React.FC<SizeAdvisorModalProps> = ({
  isOpen,
  onClose,
  productName,
  productSlug,
  onSelectSize,
}) => {
  const [heightCm, setHeightCm] = useState<string>('172');
  const [weightKg, setWeightKg] = useState<string>('65');
  const [fitPreference, setFitPreference] = useState<FitPreference>('REGULAR');
  const [notes, setNotes] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AiSizeRecommendationResponse | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const h = Number(heightCm);
    const w = Number(weightKg);
    if (!h || h < 120 || h > 230) {
      setError('Masukkan tinggi badan antara 120 - 230 cm.');
      return;
    }
    if (!w || w < 30 || w > 200) {
      setError('Masukkan berat badan antara 30 - 200 kg.');
      return;
    }

    setLoading(true);
    try {
      const res = await aiApi.recommendSize({
        productSlug,
        heightCm: h,
        weightKg: w,
        fitPreference,
        notes: notes.trim() || undefined,
      });
      setResult(res.data);
    } catch (err: any) {
      setError(
        err?.response?.data?.message || 'Gagal menghitung rekomendasi ukuran. Silakan coba lagi.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleApply = () => {
    if (!result) return;
    onSelectSize(result.recommendedSize);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="AI Size Advisor" maxWidth="max-w-md">
      <div className="space-y-5">
        <div className="p-3 bg-neutral-50 border border-forme-border rounded-sm">
          <p className="text-[10px] uppercase tracking-widest text-forme-text-secondary font-semibold">
            Produk Dianalisis
          </p>
          <p className="text-xs font-heading font-bold text-forme-text-primary mt-0.5">
            {productName}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-forme-text-primary mb-1.5">
                Tinggi Badan (cm)
              </label>
              <input
                type="number"
                min={120}
                max={230}
                value={heightCm}
                onChange={(e) => setHeightCm(e.target.value)}
                required
                className="w-full px-3 py-2 text-xs border border-forme-border rounded-sm focus:outline-none focus:border-forme-primary"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-forme-text-primary mb-1.5">
                Berat Badan (kg)
              </label>
              <input
                type="number"
                min={30}
                max={200}
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                required
                className="w-full px-3 py-2 text-xs border border-forme-border rounded-sm focus:outline-none focus:border-forme-primary"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-forme-text-primary mb-1.5">
              Preferensi Fit
            </label>
            <div className="grid grid-cols-3 gap-2">
              {FIT_OPTIONS.map((opt) => {
                const active = fitPreference === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setFitPreference(opt.value)}
                    className={`p-2.5 text-left border rounded-sm transition-all ${
                      active
                        ? 'border-forme-primary bg-forme-primary text-white'
                        : 'border-forme-border bg-white text-forme-text-primary hover:border-neutral-400'
                    }`}
                  >
                    <p className="text-xs font-bold">{opt.label}</p>
                    <p
                      className={`text-[10px] mt-0.5 ${
                        active ? 'text-neutral-300' : 'text-forme-text-secondary'
                      }`}
                    >
                      {opt.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-forme-text-primary mb-1.5">
              Catatan Tambahan (Opsional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              maxLength={300}
              placeholder="Mis. bahu lebar, suka lengan agak panjang..."
              className="w-full px-3 py-2 text-xs border border-forme-border rounded-sm focus:outline-none focus:border-forme-primary"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 p-2.5 bg-red-50 border border-red-200 text-forme-status-danger text-xs rounded-sm">
              <AlertCircle size={15} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <Button
            type="submit"
            variant="primary"
            className="w-full gap-2 text-xs uppercase tracking-widest font-bold"
            isLoading={loading}
          >
            <Sparkles size={14} />
            <span>Hitung Ukuran Terbaik</span>
          </Button>
        </form>

        {result && (
          <div className="p-4 bg-neutral-50 border border-forme-primary rounded-sm space-y-3 animate-fadeIn">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="w-11 h-11 flex items-center justify-center bg-forme-primary text-white font-heading font-black text-lg rounded-sm">
                  {result.recommendedSize}
                </span>
                <div>
                  <p className="text-xs font-heading font-bold text-forme-text-primary">
                    Rekomendasi Ukuran: {result.recommendedSize}
                  </p>
                  <p className="text-[11px] text-forme-text-secondary">
                    {result.inStock ? 'Stok tersedia' : 'Saat ini stok habis'}
                    {result.alternativeSize ? ` • Alternatif: ${result.alternativeSize}` : ''}
                  </p>
                </div>
              </div>
              <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 border border-forme-border bg-white rounded-sm text-forme-text-secondary">
                {result.aiConfigured ? 'Gemini AI' : 'Standar'}
              </span>
            </div>

            <p className="text-xs text-forme-text-secondary leading-relaxed">{result.reasoning}</p>

            {result.availableColors.length > 0 && (
              <p className="text-[11px] text-forme-text-secondary">
                Warna ready untuk ukuran {result.recommendedSize}:{' '}
                <span className="font-semibold text-forme-text-primary">
                  {result.availableColors.join(', ')}
                </span>
              </p>
            )}

            <Button
              type="button"
              variant="secondary"
              onClick={handleApply}
              className="w-full gap-2 text-xs uppercase tracking-wider font-bold border border-forme-primary"
            >
              <Check size={14} />
              <span>Terapkan Ukuran {result.recommendedSize}</span>
            </Button>
          </div>
        )}
      </div>
    </Modal>
  );
};
