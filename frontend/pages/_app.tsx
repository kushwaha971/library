import type { AppProps } from 'next/app';
import Head from 'next/head';
import { Provider } from 'react-redux';
import { Space_Grotesk } from 'next/font/google';
import { store } from '@/store';
import '../styles/globals.css';
import { ToastContainer } from '@/components/toast/ToastContainer';

const font = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-sans'
});

export default function App({ Component, pageProps }: AppProps) {
  return (
    <Provider store={store}>
      <Head>
        <title>Library Seat + Fees</title>
        <meta name="application-name" content="Library Seat + Fees" />
        <meta name="description" content="Mobile-first library seat and fees management app" />
        <meta name="theme-color" content="#1c9f7a" />
        <meta name="mobile-web-app-capable" content="yes" />
        <link rel="manifest" href="/manifest.json" />
        <link rel="icon" href="/icon-192.svg" />
        <link rel="apple-touch-icon" href="/icon-192.svg" />
      </Head>
      <main className={`${font.variable} font-[var(--font-sans)]`}>
        <Component {...pageProps} />
        <ToastContainer />
      </main>
    </Provider>
  );
}
