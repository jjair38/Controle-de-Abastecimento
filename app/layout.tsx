import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Controle de Abastecimento - Jair',
  description:
    'Registre abastecimentos, acompanhe a quilometragem percorrida, calcule o consumo médio em km/l e analise seus gastos com combustível.',
  icons: {
    icon: '/assets/aistudio/Logotipo_JJ_Automotivo_em_Azul_e_Prata_6621a1b1.png',
    apple: '/assets/aistudio/Logotipo_JJ_Automotivo_em_Azul_e_Prata_6621a1b1.png',
  },
  openGraph: {
    title: 'Controle de Abastecimento - Jair',
    description:
      'Registre abastecimentos, acompanhe a quilometragem percorrida, calcule o consumo médio em km/l e analise seus gastos com combustível.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Controle de Abastecimento - Jair',
    description:
      'Registre abastecimentos, acompanhe a quilometragem percorrida, calcule o consumo médio em km/l e analise seus gastos com combustível.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body
        className="bg-white text-slate-900 font-sans antialiased selection:bg-blue-600/15 selection:text-blue-900 min-h-screen"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
