import { QueryClientProvider } from "@tanstack/react-query";
import { type ReactNode, useEffect } from "react";

import { configureFrontendApiClient } from "../shared/api/configure-api-client";
import { queryClient } from "./query-client";
import { ToastProvider } from "./toast-provider";

export function AppProviders({ children }: { readonly children: ReactNode }): JSX.Element {
  useEffect(() => {
    configureFrontendApiClient();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>{children}</ToastProvider>
    </QueryClientProvider>
  );
}
