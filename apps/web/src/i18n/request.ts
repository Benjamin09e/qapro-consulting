import { getRequestConfig } from 'next-intl/server';
import { cookies } from 'next/headers';
import frMessages from '../../messages/fr.json';
import enMessages from '../../messages/en.json';

export default getRequestConfig(async () => {
  const cookieStore = await cookies();
  const localeCookie = cookieStore.get('locale')?.value;
  const locale = localeCookie === 'en' ? 'en' : 'fr';

  return {
    locale,
    messages: locale === 'en' ? enMessages : frMessages,
  };
});
