import { notFound } from 'next/navigation';

import Header from '@/components/Header';
import Footer from '@/components/Footer';

import { getDictionary } from '@/i18n/dictionaries';
import {
  isValidLocale,
  locales,
} from '@/i18n/config';

export function generateStaticParams() {
  return locales.map((locale) => ({
    locale,
  }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    return {};
  }

  const dictionary = await getDictionary(locale);

  return {
    title: dictionary.metadata.title,
    description: dictionary.metadata.description,
  };
}

export default async function LocaleLayout({
  children,
  params,
}) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const dictionary = await getDictionary(locale);

  return (
    <>
      <Header
        locale={locale}
        labels={dictionary.common}
      />

      {children}

      <Footer />
    </>
  );
}