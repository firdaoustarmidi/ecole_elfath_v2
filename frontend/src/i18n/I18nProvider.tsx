import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { fr } from './fr'
import { ar } from './ar'

export type Lang = 'fr' | 'ar'
const dicts = { fr, ar } as const

/** Toutes les clés « a.b.c » valides du dictionnaire (autocomplétion + contrôle). */
type Paths<T, P extends string = ''> = {
  [K in keyof T & string]: T[K] extends string ? `${P}${K}` : Paths<T[K], `${P}${K}.`>
}[keyof T & string]
export type TKey = Paths<typeof fr>

type Vars = Record<string, string | number>

interface I18n {
  lang: Lang
  dir: 'ltr' | 'rtl'
  setLang: (l: Lang) => void
  t: (key: TKey | (string & {}), vars?: Vars) => string
  locale: string
  date: (d: string | Date, opts?: Intl.DateTimeFormatOptions) => string
  month: (ym: string, short?: boolean) => string
  money: (v: number | string) => string
  number: (v: number, digits?: number) => string
  level: (code: string) => string
}

const Ctx = createContext<I18n | null>(null)

function lookup(obj: unknown, key: string): string | undefined {
  const v = key.split('.').reduce<unknown>((o, k) => (o && typeof o === 'object' ? (o as Record<string, unknown>)[k] : undefined), obj)
  return typeof v === 'string' ? v : undefined
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => (localStorage.getItem('elfath.lang') as Lang) || 'fr')
  const dir = lang === 'ar' ? 'rtl' : 'ltr'
  // Chiffres latins en arabe (usage marocain), calendrier grégorien.
  const locale = lang === 'ar' ? 'ar-MA-u-nu-latn' : 'fr-MA'

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = dir
    localStorage.setItem('elfath.lang', lang)
  }, [lang, dir])

  const setLang = useCallback((l: Lang) => setLangState(l), [])

  const value = useMemo<I18n>(() => {
    const t: I18n['t'] = (key, vars) => {
      let s = lookup(dicts[lang], key) ?? lookup(dicts.fr, key) ?? key
      if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v))
      return s
    }
    const nf = (digits = 0) => new Intl.NumberFormat(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits })
    return {
      lang, dir, setLang, t, locale,
      date: (d, opts = { day: 'numeric', month: 'long', year: 'numeric' }) =>
        new Intl.DateTimeFormat(locale, opts).format(typeof d === 'string' ? new Date(d.replace(' ', 'T')) : d),
      month: (ym, short = false) => {
        const [y, m] = ym.split('-').map(Number)
        return new Intl.DateTimeFormat(locale, { month: short ? 'short' : 'long', ...(short ? {} : { year: 'numeric' }) }).format(new Date(y, m - 1, 1))
      },
      money: (v) => `${nf(2).format(Number(v))} ${lang === 'ar' ? 'درهم' : 'DH'}`,
      number: (v, digits = 0) => nf(digits).format(v),
      level: (code) => lookup(dicts[lang].levels, code) ?? code,
    }
  }, [lang, dir, locale, setLang])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useI18n() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useI18n doit être utilisé dans <I18nProvider>')
  return c
}
