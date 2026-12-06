/**
 * Compile-time check: the prop types of the 14 components must be identical to
 * docs/design-system/components/index.d.ts. A mismatch fails `pnpm typecheck`.
 */
import type * as DS from '../../../docs/design-system/components/index.d.ts';
import type * as Mine from './index';

type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
type Expect<T extends true> = T;
type P<F> = F extends (props: infer X) => unknown ? X : never;

export type Contract = [
  Expect<Equal<P<typeof Mine.Logo>, P<typeof DS.Logo>>>,
  Expect<Equal<P<typeof Mine.Button>, P<typeof DS.Button>>>,
  Expect<Equal<P<typeof Mine.Header>, P<typeof DS.Header>>>,
  Expect<Equal<P<typeof Mine.TextField>, P<typeof DS.TextField>>>,
  Expect<Equal<P<typeof Mine.Select>, P<typeof DS.Select>>>,
  Expect<Equal<P<typeof Mine.VentureCard>, P<typeof DS.VentureCard>>>,
  Expect<Equal<P<typeof Mine.StageBadge>, P<typeof DS.StageBadge>>>,
  Expect<Equal<P<typeof Mine.DataTable>, P<typeof DS.DataTable>>>,
  Expect<Equal<P<typeof Mine.BarChart>, P<typeof DS.BarChart>>>,
  Expect<Equal<P<typeof Mine.Tabs>, P<typeof DS.Tabs>>>,
  Expect<Equal<P<typeof Mine.Toast>, P<typeof DS.Toast>>>,
  Expect<Equal<P<typeof Mine.Modal>, P<typeof DS.Modal>>>,
  Expect<Equal<P<typeof Mine.EmptyState>, P<typeof DS.EmptyState>>>,
  Expect<Equal<P<typeof Mine.Skeleton>, P<typeof DS.Skeleton>>>,
];
