import { useState } from 'react';
import type { CardData } from '../types/card';
import { CARD_TYPE_LABELS } from '../types/card';
import { fileToCompressedDataUrl } from '../utils/imageUtils';

interface CardFormProps {
  card: CardData;
  isNew: boolean;
  onChange: (card: CardData) => void;
}

function NumberSlider({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1 flex items-center justify-between text-sm font-medium text-gray-700">
        <span>{label}</span>
        <span className="tabular-nums text-gray-900">{value}</span>
      </span>
      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full"
      />
    </label>
  );
}

export default function CardForm({ card, isNew, onChange }: CardFormProps) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const update = (patch: Partial<CardData>) => {
    onChange({ ...card, ...patch } as CardData);
  };

  const onFileSelect = async (file: File | null) => {
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    try {
      const dataUrl = await fileToCompressedDataUrl(file);
      update({ illustrationImage: dataUrl });
    } catch (err) {
      console.error(err);
      setUploadError('画像の読み込みに失敗しました');
    } finally {
      setUploading(false);
    }
  };

  const changeType = (newType: CardData['type']) => {
    const base = {
      id: card.id,
      name: card.name,
      description: card.description,
      illustrationImage: card.illustrationImage,
      createdAt: card.createdAt,
      updatedAt: card.updatedAt,
    };
    if (newType === 'support') {
      onChange({ ...base, type: 'support' });
      return;
    }
    if (newType === 'virus') {
      onChange({
        ...base,
        type: 'virus',
        trait: '',
        psychicEffect: 0,
        nerveBlock: 0,
        analgesic: 0,
        antiviral: 0,
      });
      return;
    }
    if (newType === 'bacteria') {
      onChange({
        ...base,
        type: 'bacteria',
        trait: '',
        psychicEffect: 0,
        nerveBlock: 0,
        analgesic: 0,
        antibacterial: 0,
      });
      return;
    }
    onChange({
      ...base,
      type: 'medicine',
      trait: '',
      psychicEffect: 0,
      nerveBlock: 0,
      analgesic: 0,
      effectType: 'antiviral',
      effectValue: 0,
    });
  };

  return (
    <div className="flex flex-col gap-4">
      {isNew && (
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-gray-700">カード種類</span>
          <select
            value={card.type}
            onChange={(e) => changeType(e.target.value as CardData['type'])}
            className="w-full rounded border border-gray-300 px-3 py-2"
          >
            {(['virus', 'bacteria', 'medicine', 'support'] as const).map((t) => (
              <option key={t} value={t}>
                {CARD_TYPE_LABELS[t]}カード
              </option>
            ))}
          </select>
        </label>
      )}

      <label className="block">
        <span className="mb-1 block text-sm font-medium text-gray-700">名前 *</span>
        <input
          type="text"
          value={card.name}
          onChange={(e) => update({ name: e.target.value })}
          className="w-full rounded border border-gray-300 px-3 py-2"
          maxLength={40}
          required
        />
      </label>

      {card.type !== 'support' && (
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-gray-700">とくせい</span>
          <textarea
            value={card.trait}
            onChange={(e) => update({ trait: e.target.value } as Partial<CardData>)}
            rows={2}
            className="w-full rounded border border-gray-300 px-3 py-2"
            maxLength={120}
          />
        </label>
      )}

      <label className="block">
        <span className="mb-1 block text-sm font-medium text-gray-700">せつめい</span>
        <textarea
          value={card.description}
          onChange={(e) => update({ description: e.target.value })}
          rows={3}
          className="w-full rounded border border-gray-300 px-3 py-2"
          maxLength={300}
        />
      </label>

      {card.type !== 'support' && (
        <div className="grid grid-cols-1 gap-3 rounded border border-gray-200 bg-gray-50 p-3">
          <NumberSlider
            label="🧠 精神作用"
            value={card.psychicEffect}
            onChange={(v) => update({ psychicEffect: v } as Partial<CardData>)}
          />
          <NumberSlider
            label="⚡ 神経ブロック"
            value={card.nerveBlock}
            onChange={(v) => update({ nerveBlock: v } as Partial<CardData>)}
          />
          <NumberSlider
            label="🖐 鎮痛性"
            value={card.analgesic}
            onChange={(v) => update({ analgesic: v } as Partial<CardData>)}
          />

          {card.type === 'virus' && (
            <NumberSlider
              label="💊 抗ウイルス"
              value={card.antiviral}
              onChange={(v) => update({ antiviral: v } as Partial<CardData>)}
            />
          )}
          {card.type === 'bacteria' && (
            <NumberSlider
              label="💊 抗菌"
              value={card.antibacterial}
              onChange={(v) => update({ antibacterial: v } as Partial<CardData>)}
            />
          )}
          {card.type === 'medicine' && (
            <>
              <div>
                <span className="mb-1 block text-sm font-medium text-gray-700">💊 効果の種別</span>
                <div className="flex gap-4">
                  {(['antiviral', 'antibacterial'] as const).map((opt) => (
                    <label key={opt} className="flex items-center gap-1 text-sm">
                      <input
                        type="radio"
                        name="effectType"
                        checked={card.effectType === opt}
                        onChange={() => update({ effectType: opt } as Partial<CardData>)}
                      />
                      {opt === 'antiviral' ? '抗ウイルス' : '抗菌'}
                    </label>
                  ))}
                </div>
              </div>
              <NumberSlider
                label={`💊 ${card.effectType === 'antiviral' ? '抗ウイルス' : '抗菌'} 数値`}
                value={card.effectValue}
                onChange={(v) => update({ effectValue: v } as Partial<CardData>)}
              />
            </>
          )}
        </div>
      )}

      <div className="block">
        <span className="mb-1 block text-sm font-medium text-gray-700">イラスト画像</span>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => onFileSelect(e.target.files?.[0] ?? null)}
          className="block w-full text-sm"
        />
        {uploading && <p className="mt-1 text-xs text-gray-500">読み込み中...</p>}
        {uploadError && <p className="mt-1 text-xs text-red-600">{uploadError}</p>}
        {card.illustrationImage && (
          <>
            <div className="mt-3">
              <label className="block">
                <span className="mb-1 flex items-center justify-between text-sm font-medium text-gray-700">
                  <span>拡大率</span>
                  <span className="tabular-nums text-gray-900">
                    {((card.illustrationScale ?? 1) * 100).toFixed(0)}%
                  </span>
                </span>
                <input
                  type="range"
                  min={100}
                  max={300}
                  step={5}
                  value={Math.round((card.illustrationScale ?? 1) * 100)}
                  onChange={(e) => update({ illustrationScale: Number(e.target.value) / 100 })}
                  className="w-full"
                />
              </label>
            </div>
            <button
              type="button"
              onClick={() => update({ illustrationImage: null, illustrationScale: 1 })}
              className="mt-2 text-xs text-red-600 underline"
            >
              画像を削除
            </button>
          </>
        )}
      </div>
    </div>
  );
}
