import { useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useFetch } from '@/Hooks/useFetch';
import { useDebounce } from '@/Hooks/useDebounce';
import { useToast } from '@/Hooks/useToast';
import Button from '@/Components/UI/Button';
import Input from '@/Components/UI/Input';
import Select from '@/Components/UI/Select';
import Textarea from '@/Components/UI/Textarea';
import Modal from '@/Components/UI/Modal';
import DataTable from '@/Components/UI/DataTable';
import EmptyState from '@/Components/UI/EmptyState';
import ErrorState from '@/Components/UI/ErrorState';
import { SkeletonTable } from '@/Components/UI/Skeleton';
import { validateForm } from '@/Utils/validators';
import type { FormValue, ValidationRule } from '@/Utils/validators';

type CrudRow = Record<string, string | number | boolean | null | undefined>;

interface CrudField {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
  rows?: number;
  options?: { value: string; label: string }[];
  placeholder?: string;
  min?: number;
  max?: number;
  default?: FormValue;
  fullWidth?: boolean;
  rules?: ValidationRule[];
}

interface CrudColumn {
  key: string;
  label: string;
  align?: 'left' | 'center' | 'right';
  render?: (row: CrudRow) => import('react').ReactNode;
}

interface CrudService {
  list(): Promise<CrudRow[]>;
  create?(data: Record<string, FormValue>): Promise<unknown>;
  update(id: number | string, data: Record<string, FormValue>): Promise<unknown>;
  remove(id: number | string): Promise<unknown>;
}

interface CrudManagerProps {
  titulo: string;
  descripcion?: string;
  service: CrudService;
  columns: CrudColumn[];
  fields: CrudField[];
  searchKeys?: string[];
  emptyMessage?: string;
  extraActions?: (row: CrudRow) => import('react').ReactNode;
  rowKey?: string;
  createLabel?: string;
  createDefaults?: Record<string, FormValue>;
}

const inputPorTipo = (
  field: CrudField,
  value: unknown,
  onChange: import('react').ChangeEventHandler<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  error?: string,
) => {
  const inputValue = typeof value === 'string' || typeof value === 'number'
    ? value
    : value === null || value === undefined
      ? ''
      : String(value);

  switch (field.type) {
    case 'textarea':
      return <Textarea label={field.label} value={inputValue} onChange={onChange} error={error} required={field.required} rows={field.rows ?? 4} />;
    case 'select':
      return (
        <Select
          label={field.label}
          value={inputValue}
          onChange={onChange}
          error={error}
          required={field.required}
          placeholder={field.placeholder}
          options={field.options}
        />
      );
    case 'number':
      return <Input label={field.label} type="number" value={inputValue} onChange={onChange} error={error} required={field.required} min={field.min} max={field.max} />;
    case 'checkbox':
      return (
        <label className="flex items-center gap-2.5 text-sm text-ink-700 dark:text-ink-200">
          <input type="checkbox" checked={Boolean(value)} onChange={onChange} className="h-4 w-4 rounded border-ink-300 text-brand-500" />
          {field.label}
        </label>
      );
    default:
      return <Input label={field.label} type={field.type ?? 'text'} value={inputValue} onChange={onChange} error={error} required={field.required} placeholder={field.placeholder} />;
  }
};

export default function CrudManager({
  titulo,
  descripcion,
  service,
  columns,
  fields,
  searchKeys = ['nombre'],
  emptyMessage = 'No hay registros todavía.',
  extraActions,
  rowKey = 'id',
  createLabel = 'Nuevo',
  createDefaults = {},
}: CrudManagerProps) {
  const { data, loading, error, refetch } = useFetch(() => service.list(), []);
  const [query, setQuery] = useState('');
  const debounced = useDebounce(query, 300);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CrudRow | null>(null);
  const [form, setForm] = useState<Record<string, FormValue>>({});
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<CrudRow | null>(null);

  const toast = useToast();

  const registros = useMemo(() => {
    if (!data) return [];
    const q = debounced.trim().toLowerCase();
    if (!q) return data;
    return data.filter((item) =>
      searchKeys.some((k) => String(item[k] ?? '').toLowerCase().includes(q)),
    );
  }, [data, debounced, searchKeys]);

  const openCreate = () => {
    const inicial: Record<string, FormValue> = {};
    fields.forEach((f) => {
      inicial[f.name] = createDefaults[f.name] ?? (f.type === 'checkbox' ? Boolean(f.default) : f.default ?? '');
    });
    setEditing(null);
    setForm(inicial);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (row: CrudRow) => {
    const inicial: Record<string, FormValue> = {};
    fields.forEach((f) => {
      inicial[f.name] = row[f.name] ?? (f.type === 'checkbox' ? false : '');
    });
    setEditing(row);
    setForm(inicial);
    setErrors({});
    setModalOpen(true);
  };

  const handleChange = (name: string, type?: string) => (event: import('react').ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const raw = type === 'checkbox' ? (event.target as HTMLInputElement).checked : event.target.value;
    setForm((prev) => ({ ...prev, [name]: raw }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (event: import('react').SyntheticEvent) => {
    event.preventDefault();

    const rules: Record<string, ValidationRule[]> = {};
    fields.forEach((f) => {
      if (f.rules?.length) rules[f.name] = f.rules;
    });

    const { errors: validationErrors, isValid } = validateForm(form, rules);
    if (!isValid) {
      setErrors(validationErrors);
      toast.warning('Revisa el formulario', 'Hay campos con información inválida.');
      return;
    }

    setSaving(true);
    try {
      const payload = fields.reduce<Record<string, FormValue>>((acc, f) => {
        const value = form[f.name];
        acc[f.name] =
          f.type === 'number' && value !== '' ? Number(value) : f.type === 'checkbox' ? Boolean(value) : value;
        return acc;
      }, {});

      if (editing) {
        const id = editing[rowKey] as number | string;
        await service.update(id, { ...editing, ...payload });
        toast.success('Registro actualizado', 'Los cambios se guardaron correctamente.');
      } else {
        await service.create!(payload);
        toast.success('Registro creado', 'El nuevo elemento ya está disponible.');
      }

      setModalOpen(false);
      await refetch();
    } catch (err) {
      toast.error('No se pudo guardar', err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    try {
      const id = confirmDelete[rowKey] as number | string;
      await service.remove(id);
      toast.success('Registro eliminado', 'El elemento se retiró del sistema.');
      setConfirmDelete(null);
      await refetch();
    } catch (err) {
      toast.error('No se pudo eliminar', err instanceof Error ? err.message : String(err));
    }
  };

  const tableColumns: CrudColumn[] = [
    ...columns,
    {
      key: '__acciones',
      label: 'Acciones',
      align: 'right',
      render: (row: CrudRow) => (
        <div className="flex justify-end gap-2">
          {extraActions?.(row)}
          <Button variant="ghost" size="icon" onClick={() => openEdit(row)} aria-label={`Editar ${row.nombre ?? row.titulo ?? row[rowKey]}`}>
            <Pencil aria-hidden="true" className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setConfirmDelete(row)}
            aria-label={`Eliminar ${row.nombre ?? row.titulo ?? row[rowKey]}`}
            className="text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
          >
            <Trash2 aria-hidden="true" className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <section>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink-900 dark:text-ink-50">{titulo}</h1>
          {descripcion && <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">{descripcion}</p>}
        </div>

        <div className="flex flex-1 flex-wrap items-center justify-end gap-3">
          <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
            <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar…"
              aria-label={`Buscar en ${titulo}`}
              className="h-11 w-full rounded-xl border border-ink-300 bg-white pl-9 pr-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30 dark:border-ink-600 dark:bg-ink-800 dark:text-ink-100"
            />
          </div>
          <Button onClick={openCreate}>
            <Plus aria-hidden="true" className="h-4 w-4" />
            {createLabel}
          </Button>
        </div>
      </header>

      {loading && <SkeletonTable rows={6} />}

      {error && !loading && (
        <ErrorState description={error.message} onRetry={() => refetch()} />
      )}

      {!loading && !error && (
        <DataTable
          caption={titulo}
          columns={tableColumns}
          rows={registros}
          keyField={rowKey}
          empty={
            <EmptyState
              title="Sin registros"
              description={query ? 'No hay coincidencias con tu búsqueda.' : emptyMessage}
              action={<Button onClick={openCreate}>Crear el primero</Button>}
            />
          }
        />
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Editar ${titulo.toLowerCase()}` : `Nuevo ${titulo.toLowerCase()}`}
        description={editing ? 'Modifica los campos y guarda los cambios.' : 'Completa la información del nuevo registro.'}
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancelar</Button>
            <Button onClick={handleSubmit} loading={saving}>{editing ? 'Guardar cambios' : 'Crear'}</Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
          {fields.map((field) => (
            <div key={field.name} className={field.fullWidth ? 'sm:col-span-2' : ''}>
              {inputPorTipo(field, form[field.name], handleChange(field.name, field.type), errors[field.name])}
            </div>
          ))}
        </form>
      </Modal>

      <Modal
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        title="Confirmar eliminación"
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setConfirmDelete(null)}>Cancelar</Button>
            <Button variant="danger" onClick={handleDelete}>Sí, eliminar</Button>
          </>
        }
      >
        <p className="text-sm text-ink-700 dark:text-ink-200">
          ¿Seguro que deseas eliminar           <strong>{String(confirmDelete?.nombre ?? confirmDelete?.titulo ?? 'este registro')}</strong>? Esta
          acción no se puede deshacer.
        </p>
      </Modal>
    </section>
  );
}