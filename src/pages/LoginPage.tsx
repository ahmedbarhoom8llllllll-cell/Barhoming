import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { LockKeyhole, ShieldCheck, UserRound } from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { Button, Field, Input } from '../components/ui';
import { useApp } from '../state/AppContext';

export function LoginPage() {
  const { t, settings, signIn, setupCredentials, notify } = useApp();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [show, setShow] = useState(false);
  const navigate = useNavigate();
  const firstRun = !settings.username;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');

    if (firstRun) {
      if (password !== confirm) {
        setError(t('login.mismatch'));
        return;
      }
      await setupCredentials(username, password);
      notify(t('settings.credentials'));
      navigate('/admin');
      return;
    }

    if (signIn(username, password)) {
      notify(t('login.success'));
      navigate('/admin');
    } else {
      setError(t('login.error'));
    }
  };

  return (
    <div className="login-page">
      <div className="login-aside" aria-hidden="true">
        <div className="login-aside-inner">
          <div className="login-mark"><BrandMark compact to="/" /></div>
          <h2>{t('landing.footerTagline')}</h2>
          <p>{t('dashboard.subtitle')}</p>
        </div>
      </div>
      <div className="login-panel">
        <form className="login-card" onSubmit={(event) => void submit(event)}>
          <h1>{firstRun ? t('login.setupTitle') : t('login.title')}</h1>
          <p className="login-subtitle">{firstRun ? t('login.setupSubtitle') : t('login.subtitle')}</p>

          <Field label={t('login.username')}>
            <div className="input-with-icon">
              <UserRound size={17} aria-hidden="true" />
              <Input
                value={username}
                onChange={(event) => {
                  setUsername(event.target.value);
                  setError('');
                }}
                autoComplete="username"
                required
              />
            </div>
          </Field>

          <Field label={t('login.password')}>
            <div className="input-with-icon">
              {firstRun ? <ShieldCheck size={17} aria-hidden="true" /> : <LockKeyhole size={17} aria-hidden="true" />}
              <Input
                type={show ? 'text' : 'password'}
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setError('');
                }}
                autoComplete={firstRun ? 'new-password' : 'current-password'}
                required
                minLength={4}
              />
            </div>
          </Field>

          {firstRun && (
            <Field label={t('login.confirmPassword')}>
              <div className="input-with-icon">
                <ShieldCheck size={17} aria-hidden="true" />
                <Input
                  type={show ? 'text' : 'password'}
                  value={confirm}
                  onChange={(event) => {
                    setConfirm(event.target.value);
                    setError('');
                  }}
                  autoComplete="new-password"
                  required
                  minLength={4}
                />
              </div>
            </Field>
          )}

          <label className="checkbox-row">
            <input type="checkbox" checked={show} onChange={(event) => setShow(event.target.checked)} />
            <span>{show ? t('login.hidePassword') : t('login.showPassword')}</span>
          </label>

          {error && <p className="form-error" role="alert">{error}</p>}

          <Button variant="primary" type="submit" className="login-submit">
            {firstRun ? t('login.createAccount') : t('login.signIn')}
          </Button>
          <p className="login-hint">{t('login.hint')}</p>
        </form>
      </div>
    </div>
  );
}
