import React from 'react';
import { MergeSettings } from '../types';

interface SettingsPanelProps {
  settings: MergeSettings;
  onSettingsChange: <K extends keyof MergeSettings>(key: K, value: MergeSettings[K]) => void;
  isProcessing: boolean;
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({ settings, onSettingsChange, isProcessing }) => {

  const Toggle = ({ id, label, checked, disabled }: { id: keyof MergeSettings, label: string, checked: boolean, disabled: boolean }) => (
    <div className="flex items-center justify-between">
      <label htmlFor={id as string} className="font-medium text-gray-300">{label}</label>
      <button
        id={id as string}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => !disabled && onSettingsChange(id, !checked)}
        disabled={disabled}
        className={`${
          checked ? 'bg-blue-500' : 'bg-gray-600'
        } relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-800 disabled:opacity-50 disabled:cursor-not-allowed`}
      >
        <span className={`${
          checked ? 'translate-x-6' : 'translate-x-1'
        } inline-block h-4 w-4 transform rounded-full bg-white transition-transform`} />
      </button>
    </div>
  );
  
  const RadioGroup = ({
    name,
    label,
    options,
    selectedValue,
  }: {
    name: keyof MergeSettings,
    label: string,
    options: { value: string; label: string }[],
    selectedValue: string
  }) => (
    <div>
      <h4 className="font-medium text-gray-300 mb-2">{label}</h4>
      <div className="flex flex-wrap gap-2">
        {options.map(opt => (
          <button
            key={opt.value}
            onClick={() => !isProcessing && onSettingsChange(name, opt.value as any)}
            disabled={isProcessing}
            className={`px-3 py-1.5 text-sm rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-800 disabled:opacity-50 disabled:cursor-not-allowed ${
              selectedValue === opt.value
                ? 'bg-blue-500 text-white font-semibold'
                : 'bg-gray-600 text-gray-200 hover:bg-gray-500'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="bg-gray-800 p-6 rounded-lg shadow-xl border border-gray-700">
      <h3 className="text-xl font-bold text-white mb-6 border-b border-gray-600 pb-3">Merge Settings</h3>
      <div className="space-y-6">
        <Toggle id="backgroundBlur" label="Background Blur (Bokeh)" checked={settings.backgroundBlur} disabled={isProcessing} />
        <Toggle id="enhanceQuality" label="Enhance to Ultra-HD" checked={settings.enhanceQuality} disabled={isProcessing} />
        <Toggle id="generateFullBody" label="Generate Full Body" checked={settings.generateFullBody} disabled={isProcessing} />
        
        <RadioGroup
          name="lighting"
          label="Lighting Style"
          selectedValue={settings.lighting}
          options={[
            { value: 'studio', label: 'Studio' },
            { value: 'warm', label: 'Warm' },
            { value: 'natural', label: 'Natural' },
            { value: 'dramatic', label: 'Dramatic' },
          ]}
        />

        <RadioGroup
          name="aspectRatio"
          label="Aspect Ratio"
          selectedValue={settings.aspectRatio}
          options={[
            { value: 'original', label: 'Original' },
            { value: 'portrait', label: 'Portrait (A4)' },
            { value: 'landscape', label: 'Landscape (A4)' },
          ]}
        />
      </div>
    </div>
  );
};

export default SettingsPanel;
