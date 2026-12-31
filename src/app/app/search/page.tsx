import { getCurrentWorkspace } from "@/lib/session";
import { GlobalSearch } from "@/components/app/global-search";

export default async function SearchPage() {
  // Guard: establishes the workspace session; the API routes re-scope every query.
  await getCurrentWorkspace();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-normal text-ink">
          Search <span className="italic text-brand">everything.</span>
        </h1>
        <p className="mt-1 text-sm text-muted">
          Find any moment across your meetings, or ask a question and get an
          answer drawn from all of them.
        </p>
      </div>

      <GlobalSearch />
    </div>
  );
}
