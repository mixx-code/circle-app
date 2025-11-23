// AllProvider.tsx

import type { ReactNode } from "react";
import { AuthProvider } from "./context/AuthProvider";
import { ReplyProvider } from "./context/ReplyProvider";
import { ThreadProvider } from "./context/ThreadProvider";


export function AllProvider({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <ThreadProvider>
        <ReplyProvider>
          {children}
        </ReplyProvider>
      </ThreadProvider>
    </AuthProvider>
  );
}