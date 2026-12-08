import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { signUpWithEmail, authErrorMessage } from '@/lib/auth';
import { Mail, User as UserIcon, Loader2 } from 'lucide-react';
import { AuthShell, PasswordField } from '@/components/auth/AuthShell';

export default function Register() {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères.');
      return;
    }
    if (password !== confirm) {
      setError('Les mots de passe ne correspondent pas.');
      return;
    }
    setLoading(true);
    const { data, error } = await signUpWithEmail(email.trim(), password, fullName.trim() || undefined);
    setLoading(false);
    if (error) {
      setError(authErrorMessage(error.message));
      return;
    }
    if (data.session) navigate('/compte/profil/', { replace: true });
    else setSuccess(true);
  };


  const field = 'h-12 rounded-xl bg-blanc pl-11';
  const icon = 'pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-nuit/60';

  return (
    <Layout>
      <AuthShell>
        <h1 className="font-sans font-black text-bleu-athlace text-3xl lg:text-4xl mb-2">Créer un compte</h1>
        <p className="text-nuit/75 mb-8">
          Rejoins Athlace pour sauvegarder tes clubs et ton parcours sportif.
        </p>

        {success ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-blanc p-4 text-sm text-bleu-athlace" role="status">
              Inscription réussie ! Vérifie ton e-mail pour activer ton compte.
            </div>
            <Button variant="outline" className="w-full" asChild>
              <Link to="/compte/connexion/">Retour à la connexion</Link>
            </Button>
          </div>
        ) : (
          <>
            {error && (
              <div className="mb-4 rounded-xl bg-destructive/10 p-3 text-sm text-destructive" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="fullName" className="font-bold">Nom complet</Label>
                <div className="relative">
                  <UserIcon className={icon} />
                  <Input id="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)} className={field} placeholder="Prénom Nom" autoComplete="name" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email" className="font-bold">E-mail</Label>
                <div className="relative">
                  <Mail className={icon} />
                  <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required className={field} placeholder="prenom@exemple.fr" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="font-bold">Mot de passe</Label>
                <PasswordField id="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} placeholder="8 caractères minimum" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm" className="font-bold">Confirmer le mot de passe</Label>
                <PasswordField id="confirm" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required placeholder="••••••••" />
              </div>
              <Button type="submit" size="lg" className="w-full" disabled={loading}>
                {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                Créer mon compte
              </Button>
            </form>

            <p className="mt-8 text-sm text-nuit/75">
              Déjà inscrit ?{' '}
              <Link to="/compte/connexion/" className="font-bold text-bleu-athlace hover:underline">Se connecter</Link>
            </p>
          </>
        )}
      </AuthShell>
    </Layout>
  );
}
