/**
 * Settings - Hardware toggles, OpenClaw config, preferences
 */

import { motion } from 'framer-motion';
import { Settings2, Wifi, Mic, Vibrate, Sun, Moon, Eye, EyeOff, Save } from 'lucide-react';
import { useOrchestraStore } from '@/store/useOrchestraStore';

export default function Settings() {
  const { setView, config, updateConfig, hardware, toggleHardwareFeature, user, updatePreferences } = useOrchestraStore();

  return (
    <motion.div
      className="flex flex-1 flex-col px-4 pb-24 pt-14 md:px-8 md:pt-20"
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.3 }}
    >
      <div className="mb-6">
        <button onClick={() => setView('dashboard')} className="mb-2 text-sm text-slate-400 hover:text-white">
          ← Back
        </button>
        <h1 className="text-2xl font-bold">Settings</h1>
      </div>

      {/* Hardware Features */}
      <div className="glass-card mb-4 p-4">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-medium">
          <Settings2 className="h-4 w-4 text-cyan-400" /> Hardware Integration
        </h2>
        <div className="space-y-2">
          <ToggleRow
            icon={<Vibrate className="h-4 w-4" />}
            label="Haptic Feedback"
            enabled={hardware.haptics.enabled}
            onToggle={() => toggleHardwareFeature('haptics')}
          />
          <ToggleRow
            icon={<Mic className="h-4 w-4" />}
            label="Microphone Access"
            enabled={hardware.microphone.enabled}
            onToggle={() => toggleHardwareFeature('microphone')}
          />
          <ToggleRow
            icon={<Sun className="h-4 w-4" />}
            label="Ambient Light Sensor"
            enabled={hardware.ambientLight.enabled}
            onToggle={() => toggleHardwareFeature('ambientLight')}
          />
          <ToggleRow
            icon={<Wifi className="h-4 w-4" />}
            label="Wake Lock"
            enabled={hardware.wakeLock.enabled}
            onToggle={() => toggleHardwareFeature('wakeLock')}
          />
        </div>
      </div>

      {/* OpenClaw Config */}
      <div className="glass-card mb-4 p-4">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-medium">
          <Wifi className="h-4 w-4 text-purple-400" /> OpenClaw Gateway
        </h2>
        <div className="space-y-3">
          <ConfigInput
            label="Gateway URL"
            value={config.gatewayUrl}
            onChange={(v) => updateConfig({ gatewayUrl: v })}
          />
          <ConfigInput
            label="API Key"
            value={config.apiKey}
            type="password"
            onChange={(v) => updateConfig({ apiKey: v })}
          />
          <ConfigInput
            label="Workspace ID"
            value={config.workspaceId}
            onChange={(v) => updateConfig({ workspaceId: v })}
          />
          <div className="grid grid-cols-2 gap-3">
            <ConfigInput
              label="Max Agents"
              value={String(config.maxAgents)}
              onChange={(v) => updateConfig({ maxAgents: Number(v) || 8 })}
            />
            <ConfigInput
              label="Cost Limit ($)"
              value={String(config.costLimit)}
              onChange={(v) => updateConfig({ costLimit: Number(v) || 50 })}
            />
          </div>
          <div className="flex gap-3">
            <ToggleRow
              icon={config.qaEnabled ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              label="QA Enabled"
              enabled={config.qaEnabled}
              onToggle={() => updateConfig({ qaEnabled: !config.qaEnabled })}
            />
            <ToggleRow
              icon={<Save className="h-4 w-4" />}
              label="Auto Retry"
              enabled={config.autoRetry}
              onToggle={() => updateConfig({ autoRetry: !config.autoRetry })}
            />
          </div>
        </div>
      </div>

      {/* Appearance */}
      <div className="glass-card p-4">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-medium">
          <Moon className="h-4 w-4 text-amber-400" /> Appearance
        </h2>
        <div className="flex gap-2">
          {(['dark', 'light', 'auto'] as const).map((theme) => (
            <button
              key={theme}
              onClick={() => updatePreferences({ theme })}
              className={`flex-1 rounded-xl py-2 text-xs font-medium capitalize transition ${
                user?.preferences.theme === theme
                  ? 'bg-cyan-500/20 text-cyan-300'
                  : 'bg-white/5 text-slate-400 hover:text-white'
              }`}
            >
              {theme}
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

function ToggleRow({ icon, label, enabled, onToggle }: { icon: React.ReactNode; label: string; enabled: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      className="flex w-full items-center justify-between rounded-lg bg-white/5 p-3 text-left transition hover:bg-white/8"
    >
      <div className="flex items-center gap-2 text-sm">
        {icon}
        {label}
      </div>
      <div className={`h-5 w-9 rounded-full transition ${enabled ? 'bg-cyan-400' : 'bg-slate-600'}`}>
        <motion.div
          className="mt-0.5 h-4 w-4 rounded-full bg-white shadow"
          animate={{ x: enabled ? 18 : 2 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        />
      </div>
    </button>
  );
}

function ConfigInput({ label, value, type = 'text', onChange }: { label: string; value: string; type?: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="mb-1 block text-xs text-slate-500">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg bg-white/5 px-3 py-2 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-cyan-400/50"
      />
    </div>
  );
}
