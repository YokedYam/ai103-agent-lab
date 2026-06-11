import { useState } from 'react';
import { Modal } from './Modal';
import { loadAiSettings, saveAiSettings, DEFAULT_API_VERSION } from '../ai/settings';
import type { AiSettings } from '../ai/settings';

export function SettingsModal({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState<AiSettings>(() => loadAiSettings());
  const [saved, setSaved] = useState(false);

  const set = (k: keyof AiSettings, v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    setSaved(false);
  };

  const save = () => {
    saveAiSettings(form);
    setSaved(true);
  };

  const clearAll = () => {
    const blank: AiSettings = {
      endpoint: '',
      deployment: '',
      apiVersion: DEFAULT_API_VERSION,
      apiKey: '',
    };
    setForm(blank);
    saveAiSettings(blank);
    setSaved(true);
  };

  return (
    <Modal title="Azure OpenAI settings" onClose={onClose}>
      <p className="modal-note">
        These details power "Explain my architecture" in the Architect blade. They're saved only in
        this browser and sent straight to your own Azure OpenAI resource, so the usage bills to your
        account. Nothing is committed or shared.
      </p>

      <label className="field">
        <span>Endpoint</span>
        <input
          type="url"
          placeholder="https://my-resource.openai.azure.com"
          value={form.endpoint}
          onChange={(e) => set('endpoint', e.target.value)}
        />
      </label>

      <label className="field">
        <span>Deployment name</span>
        <input
          type="text"
          placeholder="gpt-4o"
          value={form.deployment}
          onChange={(e) => set('deployment', e.target.value)}
        />
      </label>

      <label className="field">
        <span>API version</span>
        <input
          type="text"
          placeholder={DEFAULT_API_VERSION}
          value={form.apiVersion}
          onChange={(e) => set('apiVersion', e.target.value)}
        />
      </label>

      <label className="field">
        <span>API key</span>
        <input
          type="password"
          placeholder="Your Azure OpenAI key"
          value={form.apiKey}
          onChange={(e) => set('apiKey', e.target.value)}
        />
      </label>

      <p className="modal-note small">
        Heads up: Azure OpenAI often blocks direct browser calls (CORS). If "Explain" fails with a
        network error, you'll need a small proxy or API Management in front of the endpoint.
      </p>

      <div className="modal-actions">
        <button className="btn-ghost" onClick={clearAll}>
          Clear
        </button>
        <button className="btn-primary" onClick={save}>
          {saved ? 'Saved' : 'Save'}
        </button>
      </div>
    </Modal>
  );
}
