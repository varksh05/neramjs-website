import { source } from '@/lib/source';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { ThemeSwitch } from 'fumadocs-ui/layouts/shared/slots/theme-switch';
import { baseOptions } from '@/lib/layout.shared';
import { ProjectLinks } from '@/components/project-links';

export default function Layout({ children }: LayoutProps<'/docs'>) {
  const base = baseOptions();
  return (
    <DocsLayout
      tree={source.getPageTree()}
      {...base}
      // GitHub and npm links sit in the sidebar's bottom bar, next to the theme switch. The Packages menu is left
      // out: the sidebar's package switcher already lists every package.
      links={base.links?.filter((link) => link.type !== 'custom' && link.type !== 'menu')}
      themeSwitch={{
        component: (
          <div className="flex min-w-0 flex-1 items-center">
            <ProjectLinks className="min-w-0 flex-1 pe-1.5" />
            <ThemeSwitch className="px-1 py-0 border-y-0 border-e-0 rounded-none *:rounded-md" />
          </div>
        ),
      }}
    >
      {children}
    </DocsLayout>
  );
}
