import {
  Children,
  cloneElement,
  isValidElement,
  type AnchorHTMLAttributes,
  type ReactElement,
  type ReactNode,
} from 'react';

export interface PartnerLinkItem {
  label: string;
  href: string;
}

export function PartnerLink({
  href,
  children,
  className = 'inline-flex items-center gap-1.5 text-xs font-semibold text-[#002395] hover:underline',
  ...rest
}: Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'target' | 'rel'> & {
  href: string;
  children: ReactNode;
}) {
  return (
    <a
      {...rest}
      href={href}
      target="_blank"
      rel="sponsored noopener noreferrer"
      className={className}
    >
      {children}
    </a>
  );
}

function enforceSponsoredLinks(node: ReactNode): ReactNode {
  return Children.map(node, (child) => {
    if (!isValidElement(child)) {
      return child;
    }

    const element = child as ReactElement<{
      children?: ReactNode;
      target?: string;
      rel?: string;
    }>;

    const processedChildren = element.props.children
      ? enforceSponsoredLinks(element.props.children)
      : element.props.children;

    if (element.type === 'a' || element.type === PartnerLink) {
      return cloneElement(
        element,
        {
          target: '_blank',
          rel: 'sponsored noopener noreferrer',
        },
        processedChildren,
      );
    }

    if (processedChildren !== element.props.children) {
      return cloneElement(element, undefined, processedChildren);
    }

    return element;
  });
}

export function PartnerCallout({
  enabled = false,
  links,
  children,
}: {
  enabled?: boolean;
  links?: PartnerLinkItem[];
  children?: ReactNode;
}) {
  if (!enabled) return null;

  return (
    <aside
      aria-label="Lien partenaire et contenu sponsorisé"
      className="min-h-[96px] rounded-xl border border-slate-200 bg-white p-5 space-y-2.5"
    >
      <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
        Lien partenaire · Publicité
      </span>
      {enforceSponsoredLinks(children)}
      {links && links.length > 0 && (
        <ul className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1">
          {links.map((item) => (
            <li key={item.href}>
              <PartnerLink href={item.href}>{item.label}</PartnerLink>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}
