import type { AppProps } from 'next/app';
import Head from 'next/head';
import { Provider } from 'react-redux';
import { Space_Grotesk } from 'next/font/google';
import Script from 'next/script';
import { ThemeProvider } from '@/components/theme/ThemeProvider';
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
      <Script id="theme-init" strategy="beforeInteractive">
        {`(function(){try{var theme=localStorage.getItem('library-theme');var resolved=theme==='dark'?'dark':'light';document.documentElement.classList.toggle('dark',resolved==='dark');document.documentElement.dataset.theme=resolved;document.body&&document.body.setAttribute('data-theme',resolved);}catch(e){}})();`}
      </Script>
      <ThemeProvider>
        <main className={`${font.variable} font-[var(--font-sans)]`}>
          <Component {...pageProps} />
          <ToastContainer />
        </main>
      </ThemeProvider>
    </Provider>
  );
}
