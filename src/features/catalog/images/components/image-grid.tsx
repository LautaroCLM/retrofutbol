import { publicFileUrl } from "@/lib/firebase/storage";

import { deleteImage, moveImageAction } from "../actions";
import type { ProductImage } from "../repository";

const small =
  "inline-flex h-9 min-w-9 items-center justify-center rounded-chapa bg-tag px-2 text-admin-small font-bold shadow-[inset_0_0_0_2px_var(--border-strong)] disabled:opacity-40";

/** Fotos del producto con orden y borrado. Cada botón es un formulario: funciona sin JavaScript. */
export function ImageGrid({ productId, images }: { productId: string; images: ProductImage[] }) {
  if (images.length === 0) return <p className="text-muted">Todavía no hay fotos.</p>;
  const sorted = [...images].sort((a, b) => a.sortOrder - b.sortOrder);
  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
      {sorted.map((image, index) => (
        <li key={image.id} className="grid gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element -- miniatura del panel, ya viene optimizada */}
          <img
            src={publicFileUrl(image.storagePath)}
            alt={image.alt}
            width={image.width ?? undefined}
            height={image.height ?? undefined}
            loading="lazy"
            className="aspect-[4/5] w-full rounded-chapa bg-cream-200 object-cover"
          />
          <div className="flex items-center gap-1">
            {index === 0 ? (
              <span className="mr-auto text-admin-small font-bold">Portada</span>
            ) : (
              <span className="mr-auto text-admin-small text-muted">Foto {index + 1}</span>
            )}
            <form action={moveImageAction.bind(null, productId, image.id, -1)}>
              <button
                className={small}
                disabled={index === 0}
                aria-label={`Mover la foto ${index + 1} antes`}
              >
                ←
              </button>
            </form>
            <form action={moveImageAction.bind(null, productId, image.id, 1)}>
              <button
                className={small}
                disabled={index === sorted.length - 1}
                aria-label={`Mover la foto ${index + 1} después`}
              >
                →
              </button>
            </form>
            <form action={deleteImage.bind(null, productId, image.id)}>
              <button
                className={`${small} text-danger`}
                aria-label={`Eliminar la foto ${index + 1}`}
              >
                Borrar
              </button>
            </form>
          </div>
        </li>
      ))}
    </ul>
  );
}
