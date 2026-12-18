'use client';

import React, { useCallback, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Download,
  Edit2,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import {
  exportRefuelingsToCSV,
  formatCurrency,
  formatDateBR,
  formatDecimal,
  formatKm,
} from '@/lib/calculations';
import { ComputedRefueling, FuelType, Vehicle } from '@/lib/types';
import { ConfirmDialog } from './ConfirmDialog';

interface HistoryViewProps {
  vehicle: Vehicle | null;
  computed: ComputedRefueling[];
  onAddRefueling: () => void;
  onEditRefueling: (refueling: ComputedRefueling) => void;
  onDeleteRefueling: (id: string) => void;
}

const TANK_FILTER_OPTIONS = [
  { id: 'ALL', label: 'Todos' },
  { id: 'FULL', label: 'Tanque completo' },
  { id: 'PARTIAL', label: 'Parcial' },
] as const;

interface HistoryItemProps {
  item: ComputedRefueling;
  onEdit: (item: ComputedRefueling) => void;
  onRequestDelete: (item: ComputedRefueling) => void;
}

const HistoryTableRow = React.memo(function HistoryTableRow({
  item,
  onEdit,
  onRequestDelete,
}: HistoryItemProps) {
  const handleEdit = useCallback(() => onEdit(item), [item, onEdit]);
  const handleDelete = useCallback(
    () => onRequestDelete(item),
    [item, onRequestDelete]
  );

  return (
    <tr className="hover:bg-slate-50/80 transition-colors">
      <td className="py-3 px-4 font-mono text-xs text-slate-900 tabular-nums whitespace-nowrap">
        {formatDateBR(item.date)}
      </td>
      <td className="py-3 px-4 max-w-[220px]">
        <div className="text-sm font-medium text-slate-900 truncate">
          {item.station || 'Posto não informado'}
        </div>
        <div className="text-xs text-slate-500 truncate">
          {item.fuelType}
          {!item.fullTank && ' · Parcial'}
          {item.notes ? ` · ${item.notes}` : ''}
        </div>
      </td>
      <td className="py-3 px-4 text-right font-mono text-xs text-slate-900 tabular-nums whitespace-nowrap">
        {formatKm(item.odometerKm)}
      </td>
      <td className="py-3 px-4 text-right font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
        {item.distanceKm !== null ? formatKm(item.distanceKm) : '—'}
      </td>
      <td className="py-3 px-4 text-right font-mono text-xs text-slate-900 tabular-nums whitespace-nowrap">
        {formatDecimal(item.liters)} L
      </td>
      <td className="py-3 px-4 text-right font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
        {formatCurrency(item.pricePerLiter)}
      </td>
      <td className="py-3 px-4 text-right font-mono text-sm font-semibold text-slate-900 tabular-nums whitespace-nowrap">
        {formatCurrency(item.totalPaid)}
      </td>
      <td className="py-3 px-4 text-right font-mono text-xs tabular-nums whitespace-nowrap">
        {item.isFirstRecord ? (
          <span className="text-slate-400">1º registro</span>
        ) : item.consumptionKmPerL !== null ? (
          <span
            className={`inline-flex items-center gap-1 font-semibold ${
              item.isEstimated ? 'text-amber-600' : 'text-emerald-600'
            }`}
            title={
              item.isEstimated
                ? 'Estimado: envolve abastecimento parcial'
                : 'Medição com tanque completo'
            }
          >
            {item.isEstimated && (
              <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
            )}
            {formatDecimal(item.consumptionKmPerL)} km/l
            {item.isEstimated ? ' (est.)' : ''}
          </span>
        ) : (
          '—'
        )}
      </td>
      <td className="py-3 px-4 text-right font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
        {item.costPerKm !== null ? `${formatCurrency(item.costPerKm)}/km` : '—'}
      </td>
      <td className="py-3 px-4 text-right whitespace-nowrap">
        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            onClick={handleEdit}
            className="p-2 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
            aria-label={`Editar abastecimento de ${formatDateBR(item.date)}`}
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors"
            aria-label={`Excluir abastecimento de ${formatDateBR(item.date)}`}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </td>
    </tr>
  );
});

const HistoryMobileCard = React.memo(function HistoryMobileCard({
  item,
  onEdit,
  onRequestDelete,
}: HistoryItemProps) {
  const handleEdit = useCallback(() => onEdit(item), [item, onEdit]);
  const handleDelete = useCallback(
    () => onRequestDelete(item),
    [item, onRequestDelete]
  );

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-sm font-semibold text-slate-900 truncate">
            {item.station || 'Posto não informado'}
          </div>
          <div className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
            {formatDateBR(item.date)} · {item.fuelType}
            {!item.fullTank ? ' · Parcial' : ''}
          </div>
        </div>
        <div className="text-right shrink-0">
          <div className="font-mono text-base font-bold text-slate-900 tabular-nums">
            {formatCurrency(item.totalPaid)}
          </div>
          <div className="font-mono text-xs text-slate-500 tabular-nums">
            {formatDecimal(item.liters)} L · {formatCurrency(item.pricePerLiter)}
            /L
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 pt-2.5 border-t border-slate-100 text-xs">
        <div>
          <span className="text-slate-500 block">Quilometragem</span>
          <span className="font-mono font-medium text-slate-900 tabular-nums">
            {formatKm(item.odometerKm)}
          </span>
        </div>
        <div>
          <span className="text-slate-500 block">Distância</span>
          <span className="font-mono font-medium text-slate-900 tabular-nums">
            {item.distanceKm !== null
              ? formatKm(item.distanceKm)
              : '1º registro'}
          </span>
        </div>
        <div>
          <span className="text-slate-500 block">Consumo médio</span>
          <span
            className={`font-mono font-semibold tabular-nums ${
              item.isEstimated ? 'text-amber-600' : 'text-emerald-600'
            }`}
          >
            {item.consumptionKmPerL !== null
              ? `${formatDecimal(item.consumptionKmPerL)} km/l${item.isEstimated ? ' (est.)' : ''}`
              : '—'}
          </span>
        </div>
        <div>
          <span className="text-slate-500 block">Custo por km</span>
          <span className="font-mono font-medium text-slate-900 tabular-nums">
            {item.costPerKm !== null
              ? `${formatCurrency(item.costPerKm)}/km`
              : '—'}
          </span>
        </div>
      </div>

      {item.notes && <p className="text-xs text-slate-600 pt-1">{item.notes}</p>}

      <div className="flex items-center justify-end gap-2 pt-2.5 border-t border-slate-100">
        <button
          type="button"
          onClick={handleEdit}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 hover:border-blue-500 hover:text-blue-600 transition-colors"
        >
          <Edit2 className="w-3.5 h-3.5" />
          Editar
        </button>
        <button
          type="button"
          onClick={handleDelete}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-red-600 bg-red-50/60 border border-red-200 hover:bg-red-50 transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Excluir
        </button>
      </div>
    </div>
  );
});

export const HistoryView = React.memo(function HistoryView({
  vehicle,
  computed,
  onAddRefueling,
  onEditRefueling,
  onDeleteRefueling,
}: HistoryViewProps) {
  const [search, setSearch] = useState('');
  const [fuelFilter, setFuelFilter] = useState<'ALL' | FuelType>('ALL');
  const [tankFilter, setTankFilter] = useState<'ALL' | 'FULL' | 'PARTIAL'>('ALL');
  const [deletingItem, setDeletingItem] = useState<ComputedRefueling | null>(
    null
  );

  // Display newest first in history table
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...computed]
      .reverse()
      .filter((r) => {
        if (fuelFilter !== 'ALL' && r.fuelType !== fuelFilter) return false;
        if (tankFilter === 'FULL' && !r.fullTank) return false;
        if (tankFilter === 'PARTIAL' && r.fullTank) return false;
        if (q) {
          const hay =
            `${r.station || ''} ${r.notes || ''} ${formatDateBR(r.date)} ${r.fuelType}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
  }, [computed, search, fuelFilter, tankFilter]);

  const handleExportCSV = useCallback(() => {
    if (vehicle) exportRefuelingsToCSV(vehicle, computed);
  }, [vehicle, computed]);

  const handleRequestDelete = useCallback((item: ComputedRefueling) => {
    setDeletingItem(item);
  }, []);

  const handleConfirmDelete = useCallback(() => {
    if (deletingItem) onDeleteRefueling(deletingItem.id);
  }, [deletingItem, onDeleteRefueling]);

  const handleCancelDelete = useCallback(() => {
    setDeletingItem(null);
  }, []);

  if (!vehicle) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
        <p className="text-sm text-slate-600">
          Cadastre ou selecione um veículo para visualizar o histórico de
          abastecimentos.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Histórico de abastecimentos
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {vehicle.brand} {vehicle.name} ·{' '}
            <span className="font-mono tabular-nums">
              {computed.length}{' '}
              {computed.length === 1 ? 'registro' : 'registros'}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={computed.length === 0}
            onClick={handleExportCSV}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-white border border-slate-200 hover:border-blue-500 text-sm font-medium text-slate-700 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4 text-blue-600" />
            Exportar CSV
          </button>
          <button
            type="button"
            onClick={onAddRefueling}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            Novo abastecimento
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-slate-50/70 border border-slate-200 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center gap-3">
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por posto, data ou observação..."
            className="w-full h-10 pl-10 pr-3.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Filtrar por combustível"
            value={fuelFilter}
            onChange={(e) => setFuelFilter(e.target.value as 'ALL' | FuelType)}
            className="h-10 px-3 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-blue-600"
          >
            <option value="ALL">Todos combustíveis</option>
            <option value="Gasolina">Gasolina</option>
            <option value="Etanol">Etanol</option>
            <option value="Diesel">Diesel</option>
            <option value="GNV">GNV</option>
          </select>

          <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl">
            {TANK_FILTER_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTankFilter(opt.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  tankFilter === opt.id
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
          <p className="text-sm text-slate-600">
            {computed.length === 0
              ? 'Nenhum abastecimento registrado para este veículo.'
              : 'Nenhum registro corresponde aos filtros aplicados.'}
          </p>
          {computed.length === 0 && (
            <button
              type="button"
              onClick={onAddRefueling}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-sm font-semibold text-white transition-colors"
            >
              <Plus className="w-4 h-4" />
              Registrar primeiro abastecimento
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4">Data</th>
                    <th className="py-3 px-4">Posto / Combustível</th>
                    <th className="py-3 px-4 text-right">Quilometragem</th>
                    <th className="py-3 px-4 text-right">Distância</th>
                    <th className="py-3 px-4 text-right">Litros</th>
                    <th className="py-3 px-4 text-right">Preço/L</th>
                    <th className="py-3 px-4 text-right">Valor pago</th>
                    <th className="py-3 px-4 text-right">Consumo</th>
                    <th className="py-3 px-4 text-right">Custo/km</th>
                    <th className="py-3 px-4 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filtered.map((item) => (
                    <HistoryTableRow
                      key={item.id}
                      item={item}
                      onEdit={onEditRefueling}
                      onRequestDelete={handleRequestDelete}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Card List */}
          <div className="md:hidden space-y-3">
            {filtered.map((item) => (
              <HistoryMobileCard
                key={item.id}
                item={item}
                onEdit={onEditRefueling}
                onRequestDelete={handleRequestDelete}
              />
            ))}
          </div>
        </>
      )}

      <ConfirmDialog
        isOpen={Boolean(deletingItem)}
        title="Excluir abastecimento?"
        description={
          deletingItem
            ? `Tem certeza que deseja excluir o registro de ${formatDateBR(deletingItem.date)} (${formatKm(deletingItem.odometerKm)}, ${formatCurrency(deletingItem.totalPaid)})? Os cálculos de consumo dos trechos seguintes serão recalculados automaticamente.`
            : ''
        }
        confirmLabel="Excluir registro"
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </div>
  );
});
