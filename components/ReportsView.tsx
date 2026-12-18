'use client';

import React, { useCallback, useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  Download,
  Minus,
} from 'lucide-react';
import {
  buildMonthlyBuckets,
  computeFuelComparison,
  computePeriodComparison,
  exportRefuelingsToCSV,
  filterByPeriod,
  formatCurrency,
  formatDateBR,
  formatDecimal,
  formatKm,
} from '@/lib/calculations';
import {
  ComputedRefueling,
  FuelComparisonItem,
  ReportPeriod,
  Vehicle,
} from '@/lib/types';
import { ColumnBarChart, TrendLineChart } from './Charts';

const FuelComparisonRow = React.memo(function FuelComparisonRow({
  row,
}: {
  row: FuelComparisonItem;
}) {
  return (
    <tr className="hover:bg-slate-50/80 transition-colors">
      <td className="py-3 px-5 font-medium text-slate-900">{row.fuelType}</td>
      <td className="py-3 px-4 text-right font-mono text-xs text-slate-600 tabular-nums">
        {row.count}
      </td>
      <td className="py-3 px-4 text-right font-mono text-xs text-slate-600 tabular-nums">
        {formatDecimal(row.totalLiters)} L
      </td>
      <td className="py-3 px-4 text-right font-mono text-xs text-slate-600 tabular-nums">
        {formatKm(row.distanceKm)}
      </td>
      <td className="py-3 px-4 text-right font-mono text-xs text-slate-600 tabular-nums">
        {formatCurrency(row.avgPricePerLiter)}
      </td>
      <td className="py-3 px-4 text-right font-mono text-xs font-semibold text-emerald-600 tabular-nums">
        {row.avgConsumptionKmPerL !== null
          ? `${formatDecimal(row.avgConsumptionKmPerL)} km/l`
          : '—'}
      </td>
      <td className="py-3 px-5 text-right font-mono text-xs font-medium text-slate-900 tabular-nums">
        {row.avgCostPerKm !== null
          ? `${formatCurrency(row.avgCostPerKm)}/km`
          : '—'}
      </td>
    </tr>
  );
});

interface ReportsViewProps {
  vehicle: Vehicle | null;
  computed: ComputedRefueling[];
}

const PERIOD_OPTIONS: { id: ReportPeriod; label: string }[] = [
  { id: 'month', label: 'Mês' },
  { id: 'quarter', label: 'Trimestre' },
  { id: 'semester', label: 'Semestre' },
  { id: 'year', label: 'Ano' },
  { id: 'all', label: 'Tudo' },
];

export const ReportsView = React.memo(function ReportsView({
  vehicle,
  computed,
}: ReportsViewProps) {
  const [period, setPeriod] = useState<ReportPeriod>('semester');

  const filteredRefuelings = useMemo(
    () => filterByPeriod(computed, period, new Date()),
    [computed, period]
  );

  const monthlyBuckets = useMemo(
    () => buildMonthlyBuckets(filteredRefuelings),
    [filteredRefuelings]
  );

  const comparison = useMemo(
    () => computePeriodComparison(computed, period, new Date()),
    [computed, period]
  );

  const fuelComparison = useMemo(
    () => computeFuelComparison(filteredRefuelings),
    [filteredRefuelings]
  );

  const consumptionSeries = useMemo(() => {
    if (period === 'month') {
      return filteredRefuelings
        .filter((r) => r.consumptionKmPerL !== null && r.consumptionKmPerL > 0)
        .map((r) => ({
          key: r.id,
          label: formatDateBR(r.date).slice(0, 5),
          value: Number((r.consumptionKmPerL || 0).toFixed(2)),
          isEstimated: r.isEstimated,
        }));
    }
    return monthlyBuckets
      .filter((b) => b.avgConsumptionKmPerL !== null)
      .map((b) => ({
        key: b.monthKey,
        label: b.label,
        value: Number((b.avgConsumptionKmPerL || 0).toFixed(2)),
      }));
  }, [period, filteredRefuelings, monthlyBuckets]);

  const monthlySpendSeries = useMemo(
    () =>
      monthlyBuckets.map((b) => ({
        key: b.monthKey,
        label: b.label,
        value: Number(b.totalSpent.toFixed(2)),
        subLabel: `${b.count} ${b.count === 1 ? 'abast.' : 'abasts.'}`,
      })),
    [monthlyBuckets]
  );

  const fuelPriceSeries = useMemo(
    () =>
      filteredRefuelings.map((r) => ({
        key: r.id,
        label: formatDateBR(r.date).slice(0, 5),
        value: Number(r.pricePerLiter.toFixed(3)),
      })),
    [filteredRefuelings]
  );

  const monthlyDistanceSeries = useMemo(
    () =>
      monthlyBuckets.map((b) => ({
        key: b.monthKey,
        label: b.label,
        value: Math.round(b.distanceKm),
      })),
    [monthlyBuckets]
  );

  const handleExportCSV = useCallback(() => {
    if (vehicle) exportRefuelingsToCSV(vehicle, filteredRefuelings);
  }, [vehicle, filteredRefuelings]);

  const formatConsumption = useCallback(
    (v: number) => `${formatDecimal(v)} km/l`,
    []
  );
  const formatSpendValue = useCallback((v: number) => formatCurrency(v), []);
  const formatSpendAxis = useCallback(
    (v: number) => `R$${Math.round(v)}`,
    []
  );
  const formatPriceValue = useCallback(
    (v: number) => `${formatCurrency(v)}/L`,
    []
  );
  const formatDistanceValue = useCallback((v: number) => formatKm(v), []);
  const formatDistanceAxis = useCallback(
    (v: number) => `${Math.round(v)}`,
    []
  );

  if (!vehicle) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
        <p className="text-sm text-slate-600">
          Cadastre ou selecione um veículo para gerar relatórios e gráficos.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Period Filter */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Relatórios e desempenho
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {vehicle.brand} {vehicle.name} · Análise histórica de consumo,
            custos e quilometragem
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 border border-slate-200 rounded-xl overflow-x-auto">
            {PERIOD_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPeriod(opt.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  period === opt.id
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={filteredRefuelings.length === 0}
            onClick={handleExportCSV}
            className="inline-flex items-center gap-2 h-9 px-3.5 rounded-xl bg-white border border-slate-200 hover:border-blue-500 text-xs font-medium text-slate-700 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5 text-blue-600" />
            Exportar CSV
          </button>
        </div>
      </div>

      {/* Period Comparison Strip */}
      {comparison && (
        <section aria-label="Comparativo entre períodos">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Comparativo entre períodos
            </h2>
            <span className="text-xs text-slate-500">
              {comparison.currentLabel} vs {comparison.previousLabel}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Consumo */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
              <div className="text-xs text-slate-500">Consumo médio</div>
              <div className="font-mono text-xl font-bold text-emerald-600 tabular-nums mt-1.5">
                {comparison.currentAvgConsumption !== null
                  ? `${formatDecimal(comparison.currentAvgConsumption)} km/l`
                  : '—'}
              </div>
              <div className="flex items-center justify-between gap-2 mt-2 text-xs">
                <span className="text-slate-500 font-mono tabular-nums">
                  Ant.:{' '}
                  {comparison.previousAvgConsumption !== null
                    ? `${formatDecimal(comparison.previousAvgConsumption)} km/l`
                    : '—'}
                </span>
                {comparison.consumptionDeltaPct !== null && (
                  <span
                    className={`inline-flex items-center gap-0.5 font-mono font-semibold tabular-nums ${
                      comparison.consumptionDeltaPct >= 0
                        ? 'text-emerald-600'
                        : 'text-amber-600'
                    }`}
                  >
                    {comparison.consumptionDeltaPct >= 0 ? (
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    ) : (
                      <ArrowDownRight className="w-3.5 h-3.5" />
                    )}
                    {comparison.consumptionDeltaPct >= 0 ? '+' : ''}
                    {formatDecimal(comparison.consumptionDeltaPct, 1)}%
                  </span>
                )}
              </div>
            </div>

            {/* Gasto total */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
              <div className="text-xs text-slate-500">Gasto total</div>
              <div className="font-mono text-xl font-bold text-slate-900 tabular-nums mt-1.5">
                {formatCurrency(comparison.currentTotalSpent)}
              </div>
              <div className="flex items-center justify-between gap-2 mt-2 text-xs">
                <span className="text-slate-500 font-mono tabular-nums">
                  Ant.: {formatCurrency(comparison.previousTotalSpent)}
                </span>
                {comparison.spentDeltaPct !== null && (
                  <span
                    className={`inline-flex items-center gap-0.5 font-mono font-semibold tabular-nums ${
                      comparison.spentDeltaPct <= 0
                        ? 'text-emerald-600'
                        : 'text-amber-600'
                    }`}
                  >
                    {comparison.spentDeltaPct > 0 ? (
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    ) : comparison.spentDeltaPct < 0 ? (
                      <ArrowDownRight className="w-3.5 h-3.5" />
                    ) : (
                      <Minus className="w-3.5 h-3.5" />
                    )}
                    {comparison.spentDeltaPct > 0 ? '+' : ''}
                    {formatDecimal(comparison.spentDeltaPct, 1)}%
                  </span>
                )}
              </div>
            </div>

            {/* Distância percorrida */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
              <div className="text-xs text-slate-500">Distância percorrida</div>
              <div className="font-mono text-xl font-bold text-slate-900 tabular-nums mt-1.5">
                {formatKm(comparison.currentDistanceKm)}
              </div>
              <div className="flex items-center justify-between gap-2 mt-2 text-xs">
                <span className="text-slate-500 font-mono tabular-nums">
                  Ant.: {formatKm(comparison.previousDistanceKm)}
                </span>
                {comparison.distanceDeltaPct !== null && (
                  <span className="inline-flex items-center gap-0.5 font-mono font-semibold text-blue-600 tabular-nums">
                    {comparison.distanceDeltaPct > 0 ? '+' : ''}
                    {formatDecimal(comparison.distanceDeltaPct, 1)}%
                  </span>
                )}
              </div>
            </div>

            {/* Custo por km */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
              <div className="text-xs text-slate-500">Custo médio por km</div>
              <div className="font-mono text-xl font-bold text-slate-900 tabular-nums mt-1.5">
                {comparison.currentCostPerKm !== null
                  ? `${formatCurrency(comparison.currentCostPerKm)}/km`
                  : '—'}
              </div>
              <div className="flex items-center justify-between gap-2 mt-2 text-xs">
                <span className="text-slate-500 font-mono tabular-nums">
                  Ant.:{' '}
                  {comparison.previousCostPerKm !== null
                    ? `${formatCurrency(comparison.previousCostPerKm)}/km`
                    : '—'}
                </span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 4 Charts Grid with Vivid Colors */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <TrendLineChart
          title="Evolução do consumo médio"
          subtitle="Rendimento médio em quilômetros por litro (km/l)"
          data={consumptionSeries}
          unit="km/l"
          valueFormatter={formatConsumption}
          accentColor="#10B981"
        />

        <ColumnBarChart
          title="Evolução dos gastos mensais"
          subtitle="Total investido em combustível mês a mês (R$)"
          data={monthlySpendSeries}
          valueFormatter={formatSpendValue}
          axisFormatter={formatSpendAxis}
          barColor="#2563EB"
        />

        <TrendLineChart
          title="Evolução do preço do combustível"
          subtitle="Valor pago por litro ao longo dos abastecimentos (R$/L)"
          data={fuelPriceSeries}
          unit="R$/L"
          valueFormatter={formatPriceValue}
          accentColor="#F97316"
        />

        <ColumnBarChart
          title="Quilômetros percorridos por mês"
          subtitle="Distância acumulada entre abastecimentos por mês (km)"
          data={monthlyDistanceSeries}
          valueFormatter={formatDistanceValue}
          axisFormatter={formatDistanceAxis}
          barColor="#0EA5E9"
        />
      </div>

      {/* Fuel Type Breakdown */}
      {fuelComparison.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="px-5 py-4 border-b border-slate-200">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Desempenho por tipo de combustível
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Consolidado do período selecionado para comparar eficiência e
              custo por quilômetro.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-5">Combustível</th>
                  <th className="py-3 px-4 text-right">Abastecimentos</th>
                  <th className="py-3 px-4 text-right">Litros</th>
                  <th className="py-3 px-4 text-right">Distância</th>
                  <th className="py-3 px-4 text-right">Preço médio/L</th>
                  <th className="py-3 px-4 text-right">Consumo médio</th>
                  <th className="py-3 px-5 text-right">Custo/km</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {fuelComparison.map((row) => (
                  <FuelComparisonRow key={row.fuelType} row={row} />
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
});
