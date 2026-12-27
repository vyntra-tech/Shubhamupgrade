import { useQuery } from "@tanstack/react-query";
import { publicService } from "@/services/public.service";
import { LinkInBioCanvas } from "@/components/public/LinkInBioCanvas";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useDocumentMeta } from "@/hooks/use-document-meta";
import { resolveMediaUrl } from "@/utils/media";

export function HomePage() {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["public", "landing"],
    queryFn: ({ signal }) => publicService.getLanding(signal),
    staleTime: 20_000,
  });

  useDocumentMeta(
    data?.profile.websiteTitle || "Shubham Upgrade",
    data?.profile.websiteDescription || "",
    resolveMediaUrl(data?.profile.favicon?.url)
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] px-4 py-8 sm:py-12">
        <div className="mx-auto max-w-2xl space-y-5">
          <div className="rounded-3xl border border-[#E2E8F0] bg-white p-8 flex flex-col items-center space-y-4">
            <Skeleton className="h-24 w-24 rounded-full" />
            <Skeleton className="h-7 w-48" />
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-12 w-full max-w-md" />
          </div>
          <Skeleton className="h-20 w-full rounded-2xl" />
          <Skeleton className="h-20 w-full rounded-2xl" />
          <Skeleton className="h-20 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center px-4">
        <div className="max-w-md w-full rounded-3xl border border-[#E2E8F0] bg-white p-8 text-center space-y-4 shadow-sm">
          <p className="text-base font-semibold text-[#DC2626]">
            {error instanceof Error ? error.message : "Failed to load Shubham Upgrade."}
          </p>
          <Button variant="outline" onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <LinkInBioCanvas
      profile={data.profile}
      links={data.links}
      socialLinks={data.socialLinks}
      appearance={data.appearance}
    />
  );
}
