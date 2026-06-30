import { notFound } from 'next/navigation';

import ReservationsClient from './ReservationsClient';

import { getDictionary } from '@/i18n/dictionaries';
import { isValidLocale } from '@/i18n/config';

export default async function MisReservasPage({
  params,
}) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const dictionary = await getDictionary(locale);

  return (
    <ReservationsClient
      locale={locale}
      labels={dictionary.reservationsPage}
    />
  );
}