import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { signInWithEmail, authErrorMessage } from '@/lib/auth';
import { Mail, Loader2 } from 'lucide-react';
import { AuthShell, PasswordField } from '@/components/auth/AuthShell';
import { cn } from '@/lib/utils';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;
  const [profile, setProfile] = useState<'pratique' | 'club'>('pratique');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const { error } = await signInWithEmail(email.trim(), password);
    setLoading(false);
    if (error) setError(authErrorMessage(error.message));
    else navigate(from || (profile === 'club' ? '/compte/mon-club/' : '/compte/profil/'), { replace: true });
  };


  return (
    <Layout>
      <AuthShell>
        <h1 className="font-sans font-black text-bleu-athlace text-3xl lg:text-4xl mb-6">Content de te revoir</h1>

        <div role="radiogroup" aria-label="Je me connecte pour" className="mb-6 grid grid-cols-2 rounded-pill bg-blanc p-1">
          {([['pratique', 'Je pratique'], ['club', 'Je gère un club']] as const).map(([value, label]) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={profile === value}
              onClick={() => setProfile(value)}
              className={cn(
                'rounded-pill py-2 text-sm font-bold transition-colors',
                profile === value ? 'bg-bleu-athlace text-creme' : 'text-nuit hover:bg-creme',
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-destructive/10 p-3 text-sm text-destructive" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="email" className="font-bold">E-mail</Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-nuit/60" />
              <Input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-12 rounded-xl bg-blanc pl-11"
                placeholder="prenom@exemple.fr"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="password" className="font-bold">Mot de passe</Label>
            <PasswordField
              id="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
            />
            <Link to="/compte/mot-de-passe-oublie/" className="inline-block pt-1 text-sm font-bold text-bleu-athlace hover:underline">
              Mot de passe oublié ?
            </Link>
          </div>
          <Button type="submit" size="lg" className="w-full" disabled={loading}>
            {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Se connecter
          </Button>
        </form>

        <p className="mt-8 text-sm text-nuit/75">
          Pas encore de compte ?{' '}
          <Link to="/compte/inscription/" className="font-bold text-bleu-athlace hover:underline">Créer un compte</Link>
        </p>
      </AuthShell>
    </Layout>
  );
}
