import { Suspense } from "react";

import { StoreFooter } from "@/components/store/store-footer";
import { StoreHeader } from "@/components/store/store-header";
import { TabBar } from "@/components/store/tab-bar";

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <StoreHeader />
      <main className="min-h-[60dvh]">{children}</main>
      <StoreFooter />
      <Suspense fallback={null}>
        <TabBar />
      </Suspense>
    </>
  );
}
