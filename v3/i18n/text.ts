import type { ReactNode } from "react";
import { createTranslator, useLocale } from "next-intl";
import { getLocale } from "next-intl/server";
import ar from "../messages/ar.json";
import en from "../messages/en.json";

/*
 * v3's own copy, for server components.
 *
 * v3 lives inside the main site, which shares one next-intl setup with v2
 * (i18n/request.ts), and that setup serves v2's text. So v3's server components
 * import useTranslations, getTranslations and getMessages from here instead of
 * from next-intl: they work the same, but read v3/messages.
 *
 * Client components keep using next-intl directly: v3's layout gives them
 * v3's text through NextIntlClientProvider.
 */

const all = { en, ar } as const;

export type Messages = typeof en;

export const messagesFor = (locale: string): Messages => (locale in all ? all[locale as keyof typeof all] : en) as Messages;

type Values = Record<string, string | number | Date | ((chunks: ReactNode) => ReactNode)>;

/** The parts of next-intl's translator v3 uses. Keys are plain strings: v3's text is not typed. */
export type Translate = {
  (key: string, values?: Values): string;
  raw: (key: string) => unknown;
  rich: (key: string, values?: Values) => ReactNode;
  has: (key: string) => boolean;
};

const translator = (locale: string, namespace?: string) =>
  createTranslator({ locale, messages: messagesFor(locale), namespace } as never) as unknown as Translate;

/** Same as next-intl's useTranslations, for v3 server components. */
export function useTranslations(namespace?: string): Translate {
  return translator(useLocale(), namespace);
}

/** Same as next-intl/server's getTranslations, for v3. */
export async function getTranslations(arg?: string | { locale?: string; namespace?: string }): Promise<Translate> {
  const options = typeof arg === "string" ? { namespace: arg } : (arg ?? {});
  return translator(options.locale ?? (await getLocale()), options.namespace);
}

/** Same as next-intl/server's getMessages, for v3. */
export async function getMessages(): Promise<Messages> {
  return messagesFor(await getLocale());
}
