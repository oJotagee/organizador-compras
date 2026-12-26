import {
  BookOpenIcon,
  CircleUserRoundIcon,
  CompassIcon,
  HouseIcon,
  ShoppingCartIcon,
} from 'lucide-react'

export const PANEL_ITEMS = [
  { href: '/inicio', label: 'Início', icon: HouseIcon },
  { href: '/receitas', label: 'Receitas', icon: BookOpenIcon },
  { href: '/explorar', label: 'Explorar', icon: CompassIcon },
  { href: '/mercearia', label: 'Mercearia', icon: ShoppingCartIcon },
  { href: '/conta', label: 'Conta', icon: CircleUserRoundIcon },
] as const

export function isPanelItemActive(href: string, pathname: string) {
  return pathname === href || pathname.startsWith(`${href}/`)
}
