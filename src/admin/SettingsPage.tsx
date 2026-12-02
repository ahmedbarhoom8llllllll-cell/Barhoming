import { useState, type FormEvent } from 'react';
import { Button, Card, CardHeader, Field, Input, PageHeader, Select } from '../components/ui';
import type { CurrencyCode, StoreSettings } from '../lib/types';
import { useApp } from '../state/AppContext';

export function SettingsPage() {
  const { t, settings, updateSettings, notify } = useApp();
  const [draft, setDraft] = useState<StoreSettings>({ ...settings });

  const patch = <K extends keyof StoreSettings>(key: K, value: StoreSettings[K]) =>
    setDraft((current) => ({ ...current, [key]: value }));

  const save = async (event: FormEvent) => {
    event.preventDefault();
    await updateSettings(draft);
    notify(t('common.saved'));
  };

  return (
    <div className="admin-page">
      <PageHeader title={t('nav.settings')} subtitle={t('settings.subtitle')} />

      <form onSubmit={save} className="settings-grid">
        <Card>
          <CardHeader title={t('settings.credentials')} subtitle={t('settings.credentialsHint')} />
          <div className="form-grid">
            <Field label={t('settings.username')}>
              <Input value={draft.username} onChange={(event) => patch('username', event.target.value)} autoComplete="username" required />
            </Field>
            <Field label={t('settings.newPassword')}>
              <Input
                type="text"
                value={draft.password}
                onChange={(event) => patch('password', event.target.value)}
                autoComplete="new-password"
                required
                minLength={4}
              />
            </Field>
          </div>
        </Card>

        <Card>
          <CardHeader title={t('settings.identity')} />
          <div className="form-grid">
            <Field label={t('common.nameAr')}>
              <Input value={draft.storeName.ar} onChange={(event) => patch('storeName', { ...draft.storeName, ar: event.target.value })} />
            </Field>
            <Field label={t('common.nameEn')}>
              <Input value={draft.storeName.en} onChange={(event) => patch('storeName', { ...draft.storeName, en: event.target.value })} />
            </Field>
            <Field label={t('settings.logoText')} className="field--full">
              <Input value={draft.logoText} onChange={(event) => patch('logoText', event.target.value)} />
            </Field>
            <Field label={t('settings.heroTitle')} className="field--full">
              <Input value={draft.heroTitle.ar} onChange={(event) => patch('heroTitle', { ...draft.heroTitle, ar: event.target.value })} />
            </Field>
            <Field label={`${t('settings.heroSubtitle')} (AR)`} className="field--full">
              <Input value={draft.heroSubtitle.ar} onChange={(event) => patch('heroSubtitle', { ...draft.heroSubtitle, ar: event.target.value })} />
            </Field>
            <Field label={`${t('settings.heroSubtitle')} (EN)`} className="field--full">
              <Input value={draft.heroSubtitle.en} onChange={(event) => patch('heroSubtitle', { ...draft.heroSubtitle, en: event.target.value })} />
            </Field>
            <Field label={t('settings.address')} className="field--full">
              <Input value={draft.address.ar} onChange={(event) => patch('address', { ...draft.address, ar: event.target.value })} />
            </Field>
          </div>
          <p className="fine-print">{t('settings.brandingHint')}</p>
        </Card>

        <div className="settings-stack">
          <Card>
            <CardHeader title={t('settings.commerce')} />
            <div className="form-grid">
              <Field label={t('settings.currency')}>
                <Select value={draft.currency} onChange={(event) => patch('currency', event.target.value as CurrencyCode)}>
                  <option value="SYP">SYP — ل.س</option>
                  <option value="USD">USD — $</option>
                </Select>
              </Field>
              <Field label={t('settings.usdRate')}>
                <Input type="number" min="1" value={draft.sypPerUsd} onChange={(event) => patch('sypPerUsd', Number(event.target.value))} />
              </Field>
              <Field label={t('settings.lowStock')}>
                <Input type="number" min="1" value={draft.lowStockDefault} onChange={(event) => patch('lowStockDefault', Number(event.target.value))} />
              </Field>
              <label className="checkbox-row checkbox-row--field">
                <input type="checkbox" checked={draft.showDualCurrency} onChange={(event) => patch('showDualCurrency', event.target.checked)} />
                <span>{t('settings.dualCurrency')}</span>
              </label>
            </div>
          </Card>

          <Card>
            <CardHeader title={t('settings.contact')} />
            <div className="form-grid">
              <Field label={t('settings.whatsapp')} hint={t('settings.contactHint')} className="field--full">
                <Input dir="ltr" value={draft.whatsapp} onChange={(event) => patch('whatsapp', event.target.value)} placeholder="+963..." />
              </Field>
              <Field label={t('settings.phone')} className="field--full">
                <Input dir="ltr" value={draft.phone} onChange={(event) => patch('phone', event.target.value)} />
              </Field>
            </div>
          </Card>

          <Card>
            <CardHeader title={t('settings.appearance')} />
            <Field label={t('settings.primaryColor')} hint={t('settings.brandingHint')}>
              <div className="color-input">
                <input type="color" value={draft.primaryColor} onChange={(event) => patch('primaryColor', event.target.value)} aria-label={t('settings.primaryColor')} />
                <Input dir="ltr" value={draft.primaryColor} onChange={(event) => patch('primaryColor', event.target.value)} />
              </div>
            </Field>
          </Card>
        </div>

        <div className="settings-save no-print">
          <Button type="submit" variant="primary">{t('common.save')}</Button>
        </div>
      </form>
    </div>
  );
}
