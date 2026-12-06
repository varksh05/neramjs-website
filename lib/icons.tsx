import { HugeiconsIcon } from '@hugeicons/react';
import {
  Alert02Icon,
  ApiIcon,
  ArrowDataTransferHorizontalIcon,
  BookOpen01Icon,
  Briefcase01Icon,
  Bug01Icon,
  Calendar03Icon,
  ChartBarBigIcon,
  CalendarCheckIcon,
  Dumbbell01Icon,
  Presentation01Icon,
  ScissorIcon,
  StethoscopeIcon,
  Store01Icon,
  TennisBallIcon,
  Ticket01Icon,
  UserGroupIcon,
  CalculatorIcon,
  Clock01Icon,
  DashboardSpeed01Icon,
  Database01Icon,
  Download01Icon,
  Exchange01Icon,
  GitCommitIcon,
  HourglassIcon,
  RepeatIcon,
  ServerStack01Icon,
  SourceCodeIcon,
  TextFontIcon,
  TimeZoneIcon,
  Timer01Icon,
  TranslateIcon,
} from '@hugeicons/core-free-icons';
import type { LoaderPlugin } from 'fumadocs-core/source';

/** Icons that pages and MDX can refer to by name (`icon: TimeZone` in frontmatter, `<Icon name="TimeZone" />`). */
export const icons = {
  Alert: Alert02Icon,
  Api: ApiIcon,
  Book: BookOpen01Icon,
  Briefcase: Briefcase01Icon,
  Bug: Bug01Icon,
  Calculator: CalculatorIcon,
  Calendar: Calendar03Icon,
  CalendarCheck: CalendarCheckIcon,
  Changelog: GitCommitIcon,
  Chart: ChartBarBigIcon,
  Clock: Clock01Icon,
  Code: SourceCodeIcon,
  Database: Database01Icon,
  Download: Download01Icon,
  Dumbbell: Dumbbell01Icon,
  Exchange: Exchange01Icon,
  Hourglass: HourglassIcon,
  Migrate: ArrowDataTransferHorizontalIcon,
  Presentation: Presentation01Icon,
  Repeat: RepeatIcon,
  Scissor: ScissorIcon,
  Server: ServerStack01Icon,
  Speed: DashboardSpeed01Icon,
  Stethoscope: StethoscopeIcon,
  Store: Store01Icon,
  TennisBall: TennisBallIcon,
  Text: TextFontIcon,
  Ticket: Ticket01Icon,
  Timer: Timer01Icon,
  TimeZone: TimeZoneIcon,
  Translate: TranslateIcon,
  UserGroup: UserGroupIcon,
};

export type IconName = keyof typeof icons;

export function Icon({ name, className }: { name: IconName; className?: string }) {
  const icon = icons[name];
  if (!icon) throw new Error(`Unknown icon "${name}". Add it to lib/icons.tsx.`);
  return <HugeiconsIcon icon={icon} className={className} />;
}

/** Turns the `icon` frontmatter of pages and folders into Hugeicons in the sidebar. */
export function hugeiconsPlugin(): LoaderPlugin {
  const replace = <T extends { icon?: unknown }>(node: T): T => {
    if (typeof node.icon === 'string') {
      if (!(node.icon in icons)) throw new Error(`Unknown icon "${node.icon}" in frontmatter. Add it to lib/icons.tsx.`);
      node.icon = <Icon name={node.icon as IconName} />;
    }
    return node;
  };
  return {
    name: 'neram:hugeicons',
    transformPageTree: { file: replace, folder: replace, separator: replace },
  };
}
