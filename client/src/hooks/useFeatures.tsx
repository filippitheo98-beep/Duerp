import { createContext, useContext, type PropsWithChildren } from "react";
import { useQuery } from "@tanstack/react-query";
import { getQueryFn } from "@/lib/queryClient";
import type { FeatureKey } from "@shared/schema";

type FeatureMap = Record<FeatureKey, boolean>;

interface FeatureContextValue {
  features: FeatureMap | null;
  isLoading: boolean;
  hasFeature: (feature: FeatureKey) => boolean;
}

const FeatureContext = createContext<FeatureContextValue>({
  features: null,
  isLoading: true,
  hasFeature: () => false,
});

export function FeaturesProvider({ children }: PropsWithChildren) {
  const { data, isLoading } = useQuery<{ features: FeatureMap }>({
    queryKey: ["/api/features/me"],
    queryFn: getQueryFn({ on401: "returnNull" }),
  });

  const hasFeature = (feature: FeatureKey) => {
    if (!data?.features) return feature === "duerp_core";
    return !!data.features[feature];
  };

  return (
    <FeatureContext.Provider value={{ features: data?.features ?? null, isLoading, hasFeature }}>
      {children}
    </FeatureContext.Provider>
  );
}

export function useFeatures() {
  return useContext(FeatureContext);
}

