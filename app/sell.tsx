import { Redirect } from "expo-router";
import { PageMeta } from "@/components/PageMeta";

/**
 * `/sell` is retired in favour of `/property/create`.
 *
 * This component is the fallback for anyone following a stale link or bookmark:
 * `noindex, follow` so the hop is not indexed but the destination is still crawled,
 * and no canonical, because this page is not a copy of anything.
 */
export default function SellRoute() {
  return (
    <>
      <PageMeta
        title="List Your Property | HomeNet BD"
        description="List your flat, house, plot or commercial space on HomeNet BD for free."
        robots="noindex, follow"
        noCanonical
      />
      <Redirect href="/property/create" />
    </>
  );
}
