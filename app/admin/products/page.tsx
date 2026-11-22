"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { PlusIcon, ProductsIcon, SearchIcon, StarIcon } from "@/components/admin/icons";
import { ProductThumb } from "@/components/admin/product-thumb";
import {
  btnPrimary,
  btnSecondary,
  cardCls,
  EmptyState,
  inputCls,
  Loading,
  PageHeader,
  Pagination,
  tableCls,
  tableWrap,
  td,
  tdR,
  th,
  thR,
  Toggle,
  trHover,
} from "@/components/admin/ui";
import { aed } from "@/lib/format";
import { brandById, categoryById, totalStock } from "@/lib/selectors";
import { categories } from "@/lib/mock-data";
import { catalog, useDemoData, useHydrated } from "@/lib/store";
import { adminProductPath } from "@/lib/routes";

const PAGE_SIZE = 20;

export default function ProductsPage() {
  const hydrated = useHydrated();
  const { products, settings } = useDemoData();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return products.filter((p) => {
      if (cat !== "all" && p.categoryId !== cat) return false;
      if (status !== "all" && p.status !== status) return false;
      if (!needle) return true;
      return (
        p.name.toLowerCase().includes(needle) ||
        (brandById(p.brandId)?.name.toLowerCase().includes(needle) ?? false) ||
        p.variants.some((v) => v.sku.toLowerCase().includes(needle))
      );
    });
  }, [products, q, cat, status]);

  if (!hydrated) return <Loading />;

  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const cur = Math.min(page, pages);
  const pageRows = rows.slice((cur - 1) * PAGE_SIZE, cur * PAGE_SIZE);
  const filtered = cat !== "all" || status !== "all" || q.trim() !== "";
  const addBtn = (
    <Link href="/admin/products/new" className={btnPrimary}>
      <PlusIcon /> Add product
    </Link>
  );

  return (
    <>
      <PageHeader
        title="Products"
        sub={`${products.length} products, ${products.filter((p) => p.status === "active").length} live in the store`}
        actions={addBtn}
      />
      <div className={cardCls}>
        <div className="flex flex-wrap gap-2 border-b border-line p-3">
          <div className="relative w-full sm:max-w-xs">
            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-steel">
              <SearchIcon />
            </span>
            <input
              className={`${inputCls} pl-9`}
              type="search"
              placeholder="Search name, brand or SKU"
              aria-label="Search products"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <select className={`${inputCls} sm:w-52`} aria-label="Category" value={cat} onChange={(e) => { setCat(e.target.value); setPage(1); }}>
            <option value="all">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <select className={`${inputCls} sm:w-40`} aria-label="Status" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            <option value="all">Any status</option>
            <option value="active">Active</option>
            <option value="draft">Draft</option>
          </select>
        </div>
        {rows.length === 0 ? (
          <EmptyState
            icon={<ProductsIcon size={20} />}
            title={filtered ? "No products match these filters" : "No products yet"}
            action={
              filtered ? (
                <button type="button" className={btnSecondary} onClick={() => { setQ(""); setCat("all"); setStatus("all"); setPage(1); }}>
                  Clear filters
                </button>
              ) : (
                addBtn
              )
            }
          >
            {filtered ? "Try a different search, or clear the filters to see every product." : "Add your first product with a photo, a price and some stock to start selling."}
          </EmptyState>
        ) : (
          <div className={tableWrap}>
            <table className={tableCls}>
              <thead>
                <tr>
                  <th className={`${th} w-20`}><span className="sr-only">Photo</span></th>
                  <th className={th}>Product</th>
                  <th className={th}>Category</th>
                  <th className={thR}>Price</th>
                  <th className={thR}>Stock</th>
                  <th className={th}>Status</th>
                  <th className={th}>Featured</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.map((p) => {
                  const prices = p.variants.map((v) => v.price);
                  const lo = prices.length ? Math.min(...prices) : 0;
                  const hi = prices.length ? Math.max(...prices) : 0;
                  const stock = totalStock(p);
                  const low = p.variants.some((v) => v.stock <= settings.lowStockThreshold);
                  const brand = brandById(p.brandId)?.name ?? "";
                  return (
                    <tr key={p.id} onClick={() => router.push(adminProductPath(p.id))} className={trHover}>
                      <td className={`${td} !py-2.5`}>
                        <ProductThumb product={p} size="size-14" />
                      </td>
                      <td className={td}>
                        <Link href={adminProductPath(p.id)} onClick={(e) => e.stopPropagation()} className="font-semibold hover:underline">
                          {p.name}
                        </Link>
                        <p className="text-xs text-steel">{brand}</p>
                      </td>
                      <td className={`${td} text-steel`}>{categoryById(p.categoryId)?.name}</td>
                      <td className={tdR}>{lo === hi ? aed(lo) : `${aed(lo)} to ${aed(hi)}`}</td>
                      <td className={tdR}>
                        {stock === 0 ? (
                          <span className="rounded-full bg-[#fdebec] px-2.5 py-0.5 text-xs font-medium text-[#a31d24]">Out of stock</span>
                        ) : (
                          <span className={low ? "inline-flex items-center gap-1.5 font-medium text-[#8a5200]" : "font-medium"}>
                            {low && <span className="size-1.5 rounded-full bg-[#f5a524]" title="A variant is low on stock" />}
                            {stock}
                          </span>
                        )}
                      </td>
                      <td className={td}>
                        <div className="flex items-center gap-2">
                          <Toggle
                            checked={p.status === "active"}
                            label={`${p.name} is active`}
                            onChange={(v) => catalog.saveProduct({ ...p, status: v ? "active" : "draft" })}
                          />
                          <span className="text-xs text-steel">{p.status === "active" ? "Active" : "Draft"}</span>
                        </div>
                      </td>
                      <td className={td}>
                        <button
                          type="button"
                          aria-pressed={p.featured}
                          aria-label={p.featured ? `Unfeature ${p.name}` : `Feature ${p.name}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            catalog.saveProduct({ ...p, featured: !p.featured });
                          }}
                          className={`rounded p-0.5 focus-visible:outline-2 focus-visible:outline-plate-blue ${p.featured ? "text-[#e9a800]" : "text-steel/40 hover:text-steel"}`}
                        >
                          <StarIcon filled={p.featured} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <Pagination page={cur} pageSize={PAGE_SIZE} total={rows.length} onPage={setPage} />
      </div>
    </>
  );
}
