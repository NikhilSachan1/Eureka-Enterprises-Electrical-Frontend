import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';

import {
  IDocReferenceHierarchyNode,
  EDocReferenceHierarchyKind,
} from '@features/site-management/doc-management/shared/types/doc-reference.interface';
import type {
  IDocReferenceLink,
  IDocReferenceStep,
} from '@features/site-management/doc-management/shared/types/doc-reference-link.interface';
import { DOC_REFERENCE_KIND_LABELS } from '@features/site-management/doc-management/shared/utils/doc-reference-hierarchy.builder';
import { resolveDocReferenceLink } from '@features/site-management/doc-management/shared/utils/doc-reference-link.util';
import { DrawerService } from '@shared/services';

@Component({
  selector: 'app-doc-reference',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [],
  templateUrl: './doc-reference.component.html',
  styleUrl: './doc-reference.component.scss',
})
export class DocReferenceComponent {
  private readonly router = inject(Router);
  private readonly drawerService = inject(DrawerService);

  readonly root = input<IDocReferenceHierarchyNode | null>(null);

  private readonly url = toSignal(
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      map(() => this.router.url)
    ),
    { initialValue: this.router.url }
  );

  /** Flatten the linked-list into a plain array, each step with where it opens (if anywhere). */
  protected readonly steps = computed<IDocReferenceStep[]>(() => {
    const tree = this.router.parseUrl(this.url());
    const segments =
      tree.root.children['primary']?.segments.map(segment => segment.path) ??
      [];
    const result: IDocReferenceStep[] = [];
    let node: IDocReferenceHierarchyNode | null | undefined = this.root();
    while (node) {
      if (node.value?.trim()) {
        result.push({
          node,
          link: resolveDocReferenceLink(node, segments, tree.queryParams),
        });
      }
      node = node.child ?? null;
    }
    return result;
  });

  protected label(node: IDocReferenceHierarchyNode): string {
    return node.labelOverride ?? DOC_REFERENCE_KIND_LABELS[node.kind];
  }

  /** Opens the document's tab searched for its number (a detail drawer it sits in closes). */
  protected open(event: Event, link: IDocReferenceLink): void {
    event.stopPropagation();
    this.drawerService.hideDrawer();
    void this.router.navigate(link.commands, { queryParams: link.queryParams });
  }

  protected tone(kind: EDocReferenceHierarchyKind): string {
    switch (kind) {
      case EDocReferenceHierarchyKind.Po:
        return 'po';
      case EDocReferenceHierarchyKind.Jmc:
        return 'jmc';
      case EDocReferenceHierarchyKind.Report:
        return 'report';
      case EDocReferenceHierarchyKind.Invoice:
        return 'invoice';
      case EDocReferenceHierarchyKind.Advance:
        return 'advance';
      case EDocReferenceHierarchyKind.BookPayment:
      case EDocReferenceHierarchyKind.BankTransfer:
        return 'payment';
      default:
        return 'x0';
    }
  }
}
