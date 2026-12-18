'use client';

import React, { useCallback, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Edit2,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Wallet,
  Wrench,
} from 'lucide-react';
import { formatCurrency, formatDateBR, formatKm } from '@/lib/calculations';
import {
  ComputedMaintenanceItem,
  MaintenanceCategory,
  MaintenanceItem,
  Vehicle,
} from '@/lib/types';
import { ConfirmDialog } from './ConfirmDialog';
import { MAINTENANCE_PRESETS, MaintenancePreset } from './MaintenanceModal';

interface MaintenanceViewProps {
  vehicle: Vehicle | null;
  effectiveOdometerKm: number;
  computedMaintenances: ComputedMaintenanceItem[];
  onAddMaintenance: (preset?: MaintenancePreset) => void;
  onEditMaintenance: (item: MaintenanceItem) => void;
  onRenewMaintenance: (item: MaintenanceItem) => void;
  onDeleteMaintenance: (id: string) => void;
  onQuickCreatePreset: (preset: MaintenancePreset) => void;
}

const CATEGORY_FILTER_OPTIONS: ('ALL' | MaintenanceCategory)[] = [
  'ALL',
  'Motor & Óleo',
  'Filtros',
  'Freios',
  'Pneus & Suspensão',
  'Elétrica',
  'Geral',
];

const STATUS_FILTER_OPTIONS = [
  { id: 'ALL', label: 'Todas' },
  { id: 'ATTENTION', label: 'Atenção / Vencidas' },
  { id: 'OK', label: 'Em dia' },
] as const;

interface MaintenanceCardProps {
  item: ComputedMaintenanceItem;
  onRenew: (item: MaintenanceItem) => void;
  onEdit: (item: MaintenanceItem) => void;
  onRequestDelete: (item: ComputedMaintenanceItem) => void;
}

const MaintenanceCard = React.memo(function MaintenanceCard({
  item,
  onRenew,
  onEdit,
  onRequestDelete,
}: MaintenanceCardProps) {
  const handleRenew = useCallback(() => onRenew(item), [item, onRenew]);
  const handleEdit = useCallback(() => onEdit(item), [item, onEdit]);
  const handleDelete = useCallback(
    () => onRequestDelete(item),
    [item, onRequestDelete]
  );

  const isOverdue = item.status === 'overdue';
  const isSoon = item.status === 'due_soon';

  const borderTone = isOverdue
    ? 'border-red-300'
    : isSoon
      ? 'border-amber-300'
      : 'border-slate-200';
  const barColor = isOverdue
    ? 'bg-red-500'
    : isSoon
      ? 'bg-amber-500'
      : 'bg-emerald-500';
  const statusTextColor = isOverdue
    ? 'text-red-600'
    : isSoon
      ? 'text-amber-600'
      : 'text-emerald-600';

  const StatusIcon = isOverdue
    ? AlertCircle
    : isSoon
      ? AlertTriangle
      : CheckCircle2;

  const statusLabel = isOverdue
    ? item.kmRemaining <= 0
      ? `Vencida · +${formatKm(Math.abs(item.kmRemaining))} de atraso`
      : 'Vencida por prazo'
    : isSoon
      ? item.kmRemaining <=
        Math.min(1500, Math.max(500, Math.round(item.intervalKm * 0.15)))
        ? `Próxima · Faltam ${formatKm(item.kmRemaining)}`
        : `Próxima · ${item.daysRemaining} dia(s)`
      : `Em dia · Faltam ${formatKm(item.kmRemaining)}`;

  return (
    <div
      className={`bg-white border ${borderTone} rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]`}
    >
      <div className="space-y-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span>{item.category}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                A cada {formatKm(item.intervalKm)}
              </span>
              {item.cost !== undefined && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {formatCurrency(item.cost)}
                  </span>
                </>
              )}
            </div>
            <h2 className="font-display text-lg font-semibold text-slate-900 truncate mt-0.5">
              {item.title}
            </h2>
          </div>

          <div
            className={`inline-flex items-center gap-1.5 text-xs font-semibold shrink-0 font-mono tabular-nums ${statusTextColor}`}
          >
            <StatusIcon className="w-4 h-4 shrink-0" />
            <span>{statusLabel}</span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-mono tabular-nums">
            <span className="text-slate-700">
              Rodados: {formatKm(item.kmDrivenSinceLast)} /{' '}
              {formatKm(item.intervalKm)}
            </span>
            <span className="text-slate-500 font-semibold">
              {Math.round(item.progressPct)}%
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
            <div
              className={`h-full rounded-full ${barColor}`}
              style={{ width: `${Math.min(100, item.progressPct)}%` }}
            />
          </div>
        </div>

        {/* KM details row */}
        <div className="grid grid-cols-3 gap-2 pt-2.5 border-t border-slate-100 text-xs">
          <div>
            <span className="text-slate-500 block">Última troca</span>
            <span className="font-mono font-medium text-slate-900 tabular-nums mt-0.5 block">
              {formatKm(item.lastDoneKm)}
            </span>
          </div>
          <div>
            <span className="text-slate-500 block">Odômetro atual</span>
            <span className="font-mono font-medium text-slate-700 tabular-nums mt-0.5 block">
              {formatKm(item.currentOdometerKm)}
            </span>
          </div>
          <div>
            <span className="text-slate-500 block">Próxima troca</span>
            <span className="font-mono text-blue-600 font-semibold tabular-nums mt-0.5 block">
              {formatKm(item.nextDueKm)}
            </span>
          </div>
        </div>

        {(item.lastDoneDate || item.nextDueDate || item.notes) && (
          <div className="text-xs text-slate-500 space-y-1">
            {(item.lastDoneDate || item.nextDueDate) && (
              <div className="font-mono tabular-nums">
                {item.lastDoneDate &&
                  `Feita em ${formatDateBR(item.lastDoneDate)}`}
                {item.lastDoneDate && item.nextDueDate && ' · '}
                {item.nextDueDate &&
                  `Limite temporal: ${formatDateBR(item.nextDueDate)}`}
              </div>
            )}
            {item.notes && <p className="text-slate-700">{item.notes}</p>}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
        <button
          type="button"
          onClick={handleRenew}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Registrar troca
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleEdit}
            className="p-2 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
            aria-label={`Editar ${item.title}`}
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors"
            aria-label={`Excluir ${item.title}`}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
});

export const MaintenanceView = React.memo(function MaintenanceView({
  vehicle,
  effectiveOdometerKm,
  computedMaintenances,
  onAddMaintenance,
  onEditMaintenance,
  onRenewMaintenance,
  onDeleteMaintenance,
  onQuickCreatePreset,
}: MaintenanceViewProps) {
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ATTENTION' | 'OK'>(
    'ALL'
  );
  const [categoryFilter, setCategoryFilter] = useState<
    'ALL' | MaintenanceCategory
  >('ALL');
  const [search, setSearch] = useState('');
  const [deletingItem, setDeletingItem] =
    useState<ComputedMaintenanceItem | null>(null);

  const summary = useMemo(() => {
    let okCount = 0;
    let dueSoonCount = 0;
    let overdueCount = 0;
    let totalCost = 0;

    for (const item of computedMaintenances) {
      if (item.status === 'overdue') overdueCount += 1;
      else if (item.status === 'due_soon') dueSoonCount += 1;
      else okCount += 1;

      if (typeof item.cost === 'number' && item.cost > 0) {
        totalCost += item.cost;
      }
    }

    return {
      okCount,
      dueSoonCount,
      overdueCount,
      totalCost,
    };
  }, [computedMaintenances]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return computedMaintenances.filter((item) => {
      if (statusFilter === 'ATTENTION' && item.status === 'ok') return false;
      if (statusFilter === 'OK' && item.status !== 'ok') return false;
      if (categoryFilter !== 'ALL' && item.category !== categoryFilter) {
        return false;
      }
      if (q) {
        const hay =
          `${item.title} ${item.category} ${item.notes || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [computedMaintenances, statusFilter, categoryFilter, search]);

  const handleOpenNew = useCallback(() => {
    onAddMaintenance();
  }, [onAddMaintenance]);

  const handleQuickCreateOil = useCallback(() => {
    onQuickCreatePreset(MAINTENANCE_PRESETS[0]);
  }, [onQuickCreatePreset]);

  const handleRequestDelete = useCallback((item: ComputedMaintenanceItem) => {
    setDeletingItem(item);
  }, []);

  const handleConfirmDelete = useCallback(() => {
    if (deletingItem) onDeleteMaintenance(deletingItem.id);
  }, [deletingItem, onDeleteMaintenance]);

  const handleCancelDelete = useCallback(() => {
    setDeletingItem(null);
  }, []);

  if (!vehicle) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
        <p className="text-sm text-slate-600">
          Cadastre ou selecione um veículo para acompanhar manutenções por
          quilometragem.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Odômetro sincronizado */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-5 border-b border-slate-200">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
            <span>
              {vehicle.brand} {vehicle.name}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums font-semibold text-blue-600">
              Odômetro atual: {formatKm(effectiveOdometerKm)}
            </span>
            <span aria-hidden="true">·</span>
            <span>Atualizado automaticamente pelos abastecimentos</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900 mt-1">
            Manutenção preventiva
          </h1>
        </div>

        <button
          type="button"
          onClick={handleOpenNew}
          className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto"
        >
          <Plus className="w-4 h-4" />
          Nova manutenção
        </button>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Em dia</span>
            <span className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </span>
          </div>
          <div className="font-mono text-2xl font-bold text-emerald-600 tabular-nums mt-2">
            {summary.okCount}
          </div>
          <p className="text-xs text-slate-500 mt-1">Dentro do intervalo</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Próximas da troca</span>
            <span className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </span>
          </div>
          <div className="font-mono text-2xl font-bold text-amber-600 tabular-nums mt-2">
            {summary.dueSoonCount}
          </div>
          <p className="text-xs text-slate-500 mt-1">Atenção preventiva</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Vencidas</span>
            <span className="w-7 h-7 rounded-lg bg-red-50 text-red-600 flex items-center justify-center">
              <AlertCircle className="w-4 h-4" />
            </span>
          </div>
          <div className="font-mono text-2xl font-bold text-red-600 tabular-nums mt-2">
            {summary.overdueCount}
          </div>
          <p className="text-xs text-slate-500 mt-1">Troca recomendada agora</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Custo registrado</span>
            <span className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Wallet className="w-4 h-4" />
            </span>
          </div>
          <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums mt-2">
            {formatCurrency(summary.totalCost)}
          </div>
          <p className="text-xs text-slate-500 mt-1">Soma das últimas trocas</p>
        </div>
      </div>

      {/* Filters */}
      {computedMaintenances.length > 0 && (
        <div className="bg-slate-50/70 border border-slate-200 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar manutenção (ex: óleo, filtro, freio)..."
              className="w-full h-10 pl-10 pr-3.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Filtrar por categoria"
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(
                  e.target.value as 'ALL' | MaintenanceCategory
                )
              }
              className="h-10 px-3 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-blue-600"
            >
              {CATEGORY_FILTER_OPTIONS.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'ALL' ? 'Todas categorias' : cat}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl">
              {STATUS_FILTER_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setStatusFilter(opt.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    statusFilter === opt.id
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
      )}

      {/* List or Empty State */}
      {computedMaintenances.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 text-center space-y-5">
          <div>
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-3">
              <Wrench className="w-6 h-6" />
            </div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Controle automático de manutenções por KM
            </h2>
            <p className="text-sm text-slate-600 mt-1.5 max-w-xl mx-auto leading-relaxed">
              Cadastre itens como troca de óleo a cada 10.000 km. A cada
              abastecimento registrado, a quilometragem restante e os alertas
              são atualizados automaticamente.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={handleQuickCreateOil}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs sm:text-sm font-semibold text-white transition-colors whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              Ativar troca de óleo (10.000 km)
            </button>
            <button
              type="button"
              onClick={handleOpenNew}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-blue-500 text-xs sm:text-sm font-medium text-slate-700 transition-colors whitespace-nowrap"
            >
              Adicionar item personalizado
            </button>
          </div>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
          <p className="text-sm text-slate-600">
            Nenhuma manutenção corresponde aos filtros selecionados.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredItems.map((item) => (
            <MaintenanceCard
              key={item.id}
              item={item}
              onRenew={onRenewMaintenance}
              onEdit={onEditMaintenance}
              onRequestDelete={handleRequestDelete}
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(deletingItem)}
        title="Excluir item de manutenção?"
        description={
          deletingItem
            ? `Tem certeza que deseja remover "${deletingItem.title}" do plano de manutenção de ${vehicle.name}?`
            : ''
        }
        confirmLabel="Excluir item"
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </div>
  );
});
