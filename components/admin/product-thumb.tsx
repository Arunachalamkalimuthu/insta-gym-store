import { ProductArt } from "@/components/product-art";
import { flavourColors } from "@/lib/mock-data";
import { brandById } from "@/lib/selectors";
import type { Product } from "@/lib/types";
import { Thumb } from "./ui";

/** Product photo (or the fallback drawing) in a square frame, for lists and tables. */
export function ProductThumb({ product, flavour, size = "size-11" }: { product?: Product; flavour?: string; size?: string }) {
  return (
    <Thumb size={size}>
      {product && (
        <ProductArt
          image={product.image}
          form={product.form}
          color={product.labelColor}
          accent={flavour ? flavourColors[flavour] : product.variants[0]?.flavour ? flavourColors[product.variants[0].flavour] : undefined}
          brand={brandById(product.brandId)?.name ?? ""}
          name={product.name}
          className="size-full"
        />
      )}
    </Thumb>
  );
}
