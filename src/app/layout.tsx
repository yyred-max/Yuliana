import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Yuliana — Junior DevOps / Cloud Engineer',
  description:
    'Portofolio Yuliana, mahasiswa Informatika UISI menuju Junior DevOps / Cloud Engineer. Proyek AWS, Peduli Donor, Hushare, dan SplitBill.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <head>
        <link rel="icon" href="data:," />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Caveat:wght@500;700&family=Courier+Prime:wght@400;700&family=Karla:ital,wght@0,400;0,600;0,800;1,400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
