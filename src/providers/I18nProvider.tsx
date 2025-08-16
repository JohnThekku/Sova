// src/providers/I18nProvider.tsx
"use client";

// Importing this on the client only avoids SSR issues
import "@/lib/i18n";

export default function I18nProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  // init happens via the import above
  return <>{children}</>;
}
