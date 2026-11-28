// eslint-disable-next-line @typescript-eslint/ban-ts-comment
//@ts-nocheck
"use client"

import { LanguageProvider } from "@/lib/localization/language";
import { useState } from "react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { ThemeProvider } from "next-themes"
import { AuthProvider } from "@/lib/auth"

export function ClientProviders({ children }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 5 * 60 * 1000, // 5 minutes
            cacheTime: 10 * 60 * 1000, // 10 minutes
          },
        },
      }),
  )

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <LanguageProvider title="Admin Panel"><AuthProvider>{children}</AuthProvider></LanguageProvider>
      </ThemeProvider>
    </QueryClientProvider>
  )
}
