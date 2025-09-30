'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Icons } from '@/components/Icons';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Link from 'next/link';
import { auth } from '@/utils/auth';
import { useToast } from '@/components/ui/use-toast';
import { getAuthError } from '@/utils/auth-errors';
import { OAuthSignIn } from '@/components/auth/OAuthSignIn';

export function LoginForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [lang, setLang] = useState<'es' | 'en' | null>(null); // 👈 ahora puede ser null
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    if (navigator.language.startsWith('es')) {
      setLang('es');
    } else {
      setLang('en');
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsLoading(true);
      await auth.signIn(email, password);
      router.push('/projects');
      router.refresh();
    } catch (error) {
      console.error('Auth error:', error);
      const { message } = getAuthError(error);
      toast({
        variant: 'destructive',
        title: lang === 'es' ? 'Error de autenticación' : 'Authentication Error',
        description: message,
        duration: 5000,
      });
    } finally {
      setIsLoading(false);
    }
  };

  // 🚨 Evitamos hidratar contenido distinto entre SSR y cliente
  if (!lang) {
    return null; // no renderizamos nada hasta saber el idioma
  }

  return (
    <Card className="w-96">
      <form onSubmit={handleSubmit}>
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl">
            {lang === 'es' ? 'Acceso' : 'Log in'}
          </CardTitle>
          <CardDescription className="text-xs">
            {lang === 'es' ? 'Bienvenido de nuevo' : 'Welcome back'}
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div>
            {lang === 'es' ? '¿No tienes cuenta?' : "Don't have an account?"}{' '}
            <Link href="/create-account" className="text-blue-500">
              {lang === 'es' ? 'Crear cuenta' : 'Create account'}
            </Link>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="email">{lang === 'es' ? 'Correo' : 'Email'}</Label>
            <Input
              id="email"
              type="email"
              placeholder={lang === 'es' ? 'ejemplo@correo.com' : 'm@example.com'}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading}
              required
            />
          </div>
          <div className="grid gap-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">
                {lang === 'es' ? 'Contraseña' : 'Password'}
              </Label>
              <Link href="/forgot-password" className="text-xs text-blue-500">
                {lang === 'es'
                  ? '¿Olvidaste tu contraseña?'
                  : 'Forgot password?'}
              </Link>
            </div>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isLoading}
              required
            />
          </div>

          <Button className="w-full" type="submit" disabled={isLoading}>
            {isLoading && (
              <Icons.spinner className="mr-2 h-4 w-4 animate-spin" />
            )}
            {lang === 'es' ? 'Ingresar' : 'Sign In'}
          </Button>
        </CardContent>
        <CardFooter>
          <OAuthSignIn isLoading={isLoading} onLoadingChange={setIsLoading} />
        </CardFooter>
      </form>
    </Card>
  );
}
