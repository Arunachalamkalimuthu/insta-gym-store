"use client";

import { CartDrawer } from "@/components/shop/cart-drawer";
import { ShopFooter } from "@/components/shop/footer";
import { ShopHeader } from "@/components/shop/header";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-white text-[14.5px] text-iron">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:start-2 focus:top-2 focus:z-[60] focus:rounded-md focus:bg-white focus:px-3 focus:py-2">
        Skip to content
      </a>
      <ShopHeader />
      <main id="main">{children}</main>
      <ShopFooter />
      <CartDrawer />
    </div>
  );
}
