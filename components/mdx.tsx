import defaultMdxComponents from 'fumadocs-ui/mdx';
import { Step, Steps } from 'fumadocs-ui/components/steps';
import { Tab, Tabs } from 'fumadocs-ui/components/tabs';
import type { MDXComponents } from 'mdx/types';
import { Icon } from '@/lib/icons';
import { BarChart } from '@/components/bar-chart';
import { Flow } from '@/components/flow';
import { Release, ReleaseSummary } from '@/components/release';
import { SlotTimeline } from '@/components/slot-timeline';
import { SlotsPlayground } from '@/components/slots-playground';
import { Stability } from '@/components/stability';

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    BarChart,
    Flow,
    Icon,
    Release,
    ReleaseSummary,
    SlotTimeline,
    SlotsPlayground,
    Stability,
    Step,
    Steps,
    Tab,
    Tabs,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
