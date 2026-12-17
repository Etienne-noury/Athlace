import { AdminPreviewBar } from '@/components/layout/AdminPreviewBar';
import { ReactNode } from 'react';
import { Header } from './Header';
import { Footer } from './Footer';

interface LayoutProps {
  children: ReactNode;
  /** Sur ordinateur, la page tient dans l'écran et ne défile pas (seuls ses blocs internes défilent), sans pied de page. */
  desktopFixed?: boolean;
}

export function Layout({ children, desktopFixed }: LayoutProps) {
  return (
    <div className={desktopFixed ? 'min-h-screen flex flex-col xl:h-dvh xl:min-h-0 xl:overflow-hidden' : 'min-h-screen flex flex-col'}>
      <AdminPreviewBar />
      <Header />
      <main className={desktopFixed ? 'flex-1 xl:flex xl:min-h-0 xl:flex-col' : 'flex-1'}>
        {children}
      </main>
      {desktopFixed ? <div className="xl:hidden"><Footer /></div> : <Footer />}
    </div>
  );
}
