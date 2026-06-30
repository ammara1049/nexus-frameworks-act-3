import { notFound } from 'next/navigation';

import CoworkingClient from './CoworkingClient';

import { getDictionary } from '@/i18n/dictionaries';
import { isValidLocale } from '@/i18n/config';

export default async function CoworkingPage({
  params,
}) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const dictionary = await getDictionary(locale);

  return (
    <CoworkingClient
      locale={locale}
      labels={dictionary.coworkingPage}
    />
  );
}