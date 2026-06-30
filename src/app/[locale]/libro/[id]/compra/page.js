import { notFound } from 'next/navigation';

import PurchaseClient from './PurchaseClient';

import { getDictionary } from '@/i18n/dictionaries';
import { isValidLocale } from '@/i18n/config';

export default async function PurchasePage({
  params,
}) {
  const { locale, id } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const dictionary = await getDictionary(locale);

  return (
    <PurchaseClient
      locale={locale}
      publicationId={id}
      labels={dictionary.purchase}
    />
  );
}