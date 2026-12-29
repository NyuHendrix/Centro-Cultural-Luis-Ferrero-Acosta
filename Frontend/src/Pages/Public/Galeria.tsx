import { useState } from 'react';
import { useFetch } from '@/Hooks/useFetch';
import { contenidoService } from '@/Services/contenidoService';
import type { Contenido } from '@/Services/contenidoService';
import SectionTitle from '@/Components/Common/SectionTitle';
import Modal from '@/Components/UI/Modal';
import { Skeleton } from '@/Components/UI/Skeleton';
import EmptyState from '@/Components/UI/EmptyState';

const FALLBACK_IMAGES = ['/rielDeOrotina.jpeg', '/Orotina_Pavilion._Costa_Rica.jpeg', '/orotina.jpeg', '/imgCarga138.jpeg'];

function resolveImage(image: string | undefined, index = 0) {
  const value = typeof image === 'string' ? image.trim() : '';
  if (value) {
    if (/^(https?:|data:image\/)/i.test(value)) return value;
    return `/${value.replace(/^\/+/, '')}`;
  }
  return FALLBACK_IMAGES[index % FALLBACK_IMAGES.length];
}

export default function Galeria() {
  const { data, loading } = useFetch(() => contenidoService.bySeccion('galeria_ferrocarril'), []);
  const [seleccionado, setSeleccionado] = useState<Contenido | null>(null);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <SectionTitle
        eyebrow="Archivo fotográfico"
        title="Galería Ferrocarril"
        description="Imágenes, planos y objetos que documentan la vida del Ferrocarril al Pacífico en Orotina."
      />

      {loading && (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-56 w-full rounded-2xl" />)}
        </div>
      )}

      {!loading && data && data.length === 0 && (
        <div className="mt-8">
          <EmptyState title="Galería en curaduría" description="Pronto publicaremos nuevas piezas del archivo." />
        </div>
      )}

      {!loading && data && data.length > 0 && (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((pieza) => (
            <li key={pieza.id}>
              <button
                type="button"
                onClick={() => setSeleccionado(pieza)}
                className="group w-full overflow-hidden rounded-2xl border border-ink-200 text-left transition hover:shadow-soft dark:border-ink-700"
              >
                <img
                  src={resolveImage(pieza.imagen, Number(pieza.id ?? 0))}
                  alt={pieza.titulo || 'Imagen del archivo hist?rico'}
                  loading="lazy"
                  onError={(event) => {
                    event.currentTarget.onerror = null;
                    event.currentTarget.src = FALLBACK_IMAGES[(Number(pieza.id) || 0) % FALLBACK_IMAGES.length];
                  }}
                  className="h-56 w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                />
                <span className="block p-4">
                  <span className="block font-display text-base font-semibold text-ink-900 dark:text-ink-50">{pieza.titulo}</span>
                  <span className="mt-1 block text-sm text-ink-500 dark:text-ink-400">{pieza.cuerpo}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <Modal open={Boolean(seleccionado)} onClose={() => setSeleccionado(null)} title={seleccionado?.titulo ?? ''} size="lg">
        {seleccionado && (
          <img
            src={resolveImage(seleccionado.imagen, Number(seleccionado.id ?? 0))}
            alt={seleccionado.titulo || 'Imagen del archivo hist?rico'}
            onError={(event) => {
              event.currentTarget.onerror = null;
              event.currentTarget.src = FALLBACK_IMAGES[(Number(seleccionado.id) || 0) % FALLBACK_IMAGES.length];
            }}
            className="max-h-[70vh] w-full rounded-xl object-contain"
          />
        )}
        <p className="mt-4 text-sm leading-relaxed text-ink-700 dark:text-ink-200">{seleccionado?.cuerpo}</p>
      </Modal>
    </div>
  );
}