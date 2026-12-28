import {
  Activity, ArrowRight, Award, Bell, BookOpen, Bot, Briefcase, Building,
  Calendar, ChartNoAxesCombined, Construction, CreditCard, Crown, Database,
  Globe, HandHeart, Home, Landmark, LayoutGrid, Mail, MapPin, ShieldCheck,
  ShoppingBag, Tag, TrendingUp, UserRoundCheck, Users, type AppIcon,
} from '@/components/icons';

// Explicit imports keep the shared icon set tree-shakeable. Routes use the same
// pictogram in the header, footer, hub catalogue and administration views.
const routeIcons: Record<string, AppIcon> = {
  '/': Home,
  '/palace': Crown,
  '/community': Users,
  '/chiefs': Landmark,
  '/heritage': BookOpen,
  '/content': BookOpen,
  '/admin/content': BookOpen,
  '/admin/announcements': Bell,
  '/development': HandHeart,
  '/marketplace': ShoppingBag,
  '/explore': MapPin,
  '/discover': Landmark,
  '/marketplace/vendors': ShoppingBag,
  '/directory': Building,
  '/tourism': MapPin,
  '/vendor/dashboard': LayoutGrid,
  '/hub': LayoutGrid,
  '/admin/roles': UserRoundCheck,
  '/admin/ai': Bot,
  '/contact': Mail,
  '/hub/palace': Crown,
  '/hub/community': Users,
  '/hub/chiefs': Landmark,
  '/hub/museum': BookOpen,
  '/hub/development': HandHeart,
  '/hub/marketplace': ShoppingBag,
  '/hub/tourism': MapPin,
  '/hub/diaspora': Globe,
  '/hub/infrastructure': Construction,
  '/hub/opportunities': Briefcase,
  '/hub/festival': Calendar,
  '/hub/ticketing': Calendar,
  '/admin/ticketing': Calendar,
  '/hub/directories': Building,
  '/hub/classifieds': Tag,
  '/hub/membership': Award,
  '/hub/revenue': TrendingUp,
  '/hub/my': Activity,
  '/hub/review': ShieldCheck,
  '/hub/payments': CreditCard,
  '/hub/notifications': Bell,
  '/hub/assistant': Bot,
  '/hub/summary': ChartNoAxesCombined,
  '/hub/verify': UserRoundCheck,
  '/hub/migration': Database,
};

export function RouteIcon({ href, className = 'h-4 w-4 shrink-0' }: { href: string; className?: string }) {
  const Icon = routeIcons[href] ?? ArrowRight;
  return <Icon className={className} aria-hidden="true" focusable="false" />;
}
