'use client';

import React, { useCallback, useMemo } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Bell,
  CheckCircle2,
  Droplets,
  Fuel,
  Gauge,
  MapPin,
  Plus,
  Route,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import {
  buildMonthlyBuckets,
  computeAlerts,
  computeDashboardMetrics,
  formatCurrency,
  formatDateBR,
  formatDecimal,
  formatKm,
} from '@/lib/calculations';
import {
  ActiveTab,
  AlertItem,
  ComputedMaintenanceItem,
  ComputedRefueling,
  Vehicle,
} from '@/lib/types';
import { TrendLineChart } from './Charts';

const AlertCard = React.memo(function AlertCard({
  alert,
  onNavigate,
}: {
  alert: AlertItem;
  onNavigate: (tab: ActiveTab) => void;
}) {
  const Icon =
    alert.severity === 'danger'
      ? AlertCircle
      : alert.severity === 'warning'
        ? AlertTriangle
        : Bell;
  const toneClass =
    alert.severity === 'danger'
      ? 'border-red-200 bg-red-50/70'
      : alert.severity === 'warning'
        ? 'border-amber-200 bg-amber-50/70'
        : 'border-blue-200 bg-blue-50/70';
  const iconWrapClass =
    alert.severity === 'danger'
      ? 'bg-red-100 text-red-600'
      : alert.severity === 'warning'
        ? 'bg-amber-100 text-amber-600'
        : 'bg-blue-100 text-blue-600';
  const metricColor =
    alert.severity === 'danger'
      ? 'text-red-600'
      : alert.severity === 'warning'
        ? 'text-amber-700'
        : 'text-blue-600';

  const handleNavigate = useCallback(() => {
    if (alert.targetTab) onNavigate(alert.targetTab);
  }, [alert.targetTab, onNavigate]);

  return (
    <div
      className={`rounded-2xl border p-4 flex items-start justify-between gap-4 ${toneClass}`}
    >
      <div className="flex items-start gap-3 min-w-0">
        <div
          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${iconWrapClass}`}
        >
          <Icon className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-slate-900">
            {alert.title}
          </h3>
          <p className="text-xs text-slate-600 mt-1 leading-relaxed">
            {alert.description}
          </p>
          {alert.targetTab && (
            <button
              type="button"
              onClick={handleNavigate}
              className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 transition-colors"
            >
              Abrir manutenções
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
      <span
        className={`font-mono text-xs font-bold tabular-nums shrink-0 ${metricColor}`}
      >
        {alert.metricLabel}
      </span>
    </div>
  );
});

interface DashboardViewProps {
  vehicle: Vehicle | null;
  vehicles: Vehicle[];
  effectiveOdometerKm: number;
  computed: ComputedRefueling[];
  computedMaintenances: ComputedMaintenanceItem[];
  onSelectVehicle: (id: string) => void;
  onAddRefueling: () => void;
  onAddVehicle: () => void;
  onNavigate: (tab: ActiveTab) => void;
}

export const DashboardView = React.memo(function DashboardView({
  vehicle,
  vehicles,
  effectiveOdometerKm,
  computed,
  computedMaintenances,
  onSelectVehicle,
  onAddRefueling,
  onAddVehicle,
  onNavigate,
}: DashboardViewProps) {
  const metrics = useMemo(
    () => computeDashboardMetrics(computed, new Date()),
    [computed]
  );

  const alerts = useMemo(() => {
    if (!vehicle) return [];
    return computeAlerts(vehicle, computed, new Date(), computedMaintenances);
  }, [vehicle, computed, computedMaintenances]);

  const recentConsumptionChart = useMemo(() => {
    const withConsumption = computed.filter(
      (r) => r.consumptionKmPerL !== null && r.consumptionKmPerL > 0
    );
    return withConsumption.slice(-8).map((r) => ({
      key: r.id,
      label: formatDateBR(r.date).slice(0, 5),
      value: Number((r.consumptionKmPerL || 0).toFixed(2)),
      isEstimated: r.isEstimated,
    }));
  }, [computed]);

  const monthlySpendChart = useMemo(() => {
    const buckets = buildMonthlyBuckets(computed).slice(-6);
    return buckets.map((b) => ({
      key: b.monthKey,
      label: b.label,
      value: Number(b.totalSpent.toFixed(2)),
    }));
  }, [computed]);

  const formatConsumptionValue = useCallback(
    (v: number) => `${formatDecimal(v)} km/l`,
    []
  );
  const handleVehicleChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      onSelectVehicle(e.target.value);
    },
    [onSelectVehicle]
  );
  const handleNavigateHistory = useCallback(
    () => onNavigate('history'),
    [onNavigate]
  );
  const handleNavigateReports = useCallback(
    () => onNavigate('reports'),
    [onNavigate]
  );

  if (!vehicle) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-12 text-center max-w-2xl mx-auto my-8 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-4">
          <Fuel className="w-6 h-6" />
        </div>
        <h2 className="font-display text-2xl font-bold text-slate-900">
          Cadastre seu primeiro veículo
        </h2>
        <p className="text-sm text-slate-600 mt-2 max-w-md mx-auto leading-relaxed">
          Para começar a acompanhar consumo em km/l, gastos mensais e custo por
          quilômetro, adicione um veículo à sua garagem.
        </p>
        <button
          type="button"
          onClick={onAddVehicle}
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-sm font-semibold text-white transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Cadastrar veículo
        </button>
      </div>
    );
  }

  const displayConsumption =
    metrics.monthAvgConsumption ?? metrics.overallAvgConsumption;
  const displayCostPerKm =
    metrics.monthAvgCostPerKm ?? metrics.overallAvgCostPerKm;
  const displayPricePerLiter =
    metrics.monthAvgPricePerLiter ??
    (metrics.latestRefueling ? metrics.latestRefueling.pricePerLiter : null);

  return (
    <div className="space-y-8">
      {/* Simplistic Vehicle Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-6 border-b border-slate-200">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-slate-500">
            <span className="text-blue-600 font-semibold">Veículo ativo</span>
            <span aria-hidden="true">·</span>
            <span>{vehicle.defaultFuel}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-slate-700">
              Odômetro: {formatKm(effectiveOdometerKm)}
            </span>
            {vehicle.tankCapacity && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  Tanque: {vehicle.tankCapacity} L
                </span>
              </>
            )}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1.5 tracking-tight text-balance">
            {vehicle.brand} {vehicle.name} ({vehicle.year})
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {vehicles.length > 1 && (
            <select
              aria-label="Selecionar veículo"
              value={vehicle.id}
              onChange={handleVehicleChange}
              className="h-10 px-3.5 rounded-xl bg-white border border-slate-200 text-sm font-medium text-slate-900 focus:outline-none focus:border-blue-600"
            >
              {vehicles.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.brand} {v.name} ({v.year})
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            onClick={onAddRefueling}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0 shadow-xs"
          >
            <Plus className="w-4 h-4" />
            Registrar abastecimento
          </button>
        </div>
      </div>

      {/* 6 Primary KPIs - Clean White Cards with Vivid Accents */}
      <section aria-label="Indicadores principais">
        <div className="flex items-center justify-between mb-3.5">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Resumo do mês ({metrics.monthLabel})
          </h2>
          <span className="text-xs text-slate-500 font-mono tabular-nums">
            {metrics.monthCount}{' '}
            {metrics.monthCount === 1 ? 'abastecimento' : 'abastecimentos'} no mês
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Card 1: Total gasto no mês */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Total gasto no mês
              </span>
              <span className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <Wallet className="w-4 h-4" />
              </span>
            </div>
            <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums mt-2.5">
              {formatCurrency(metrics.monthTotalSpent)}
            </div>
            <p className="text-xs text-slate-500 mt-2 font-mono tabular-nums">
              Acumulado geral: {formatCurrency(metrics.overallTotalSpent)}
            </p>
          </div>

          {/* Card 2: Total de litros no mês */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Litros abastecidos no mês
              </span>
              <span className="w-8 h-8 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                <Droplets className="w-4 h-4" />
              </span>
            </div>
            <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums mt-2.5">
              {formatDecimal(metrics.monthTotalLiters)} L
            </div>
            <p className="text-xs text-slate-500 mt-2 font-mono tabular-nums">
              {metrics.monthCount}{' '}
              {metrics.monthCount === 1 ? 'registro em' : 'registros em'}{' '}
              {metrics.monthLabel}
            </p>
          </div>

          {/* Card 3: Quilômetros rodados no mês */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Quilômetros rodados no mês
              </span>
              <span className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <Route className="w-4 h-4" />
              </span>
            </div>
            <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums mt-2.5">
              {formatKm(metrics.monthDistanceKm)}
            </div>
            <p className="text-xs text-slate-500 mt-2 font-mono tabular-nums">
              Total rastreado: {formatKm(metrics.overallDistanceKm)}
            </p>
          </div>

          {/* Card 4: Consumo médio (km/l) */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Consumo médio
              </span>
              <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <Gauge className="w-4 h-4" />
              </span>
            </div>
            <div className="font-mono text-2xl font-bold text-emerald-600 tabular-nums mt-2.5">
              {displayConsumption !== null
                ? `${formatDecimal(displayConsumption)} km/l`
                : '—'}
            </div>
            <p className="text-xs text-slate-500 mt-2 font-mono tabular-nums">
              {metrics.monthAvgConsumption !== null
                ? metrics.monthConsumptionIsEstimated
                  ? 'Estimado no mês (abast. parcial)'
                  : `Média do mês · Geral: ${formatDecimal(metrics.overallAvgConsumption)} km/l`
                : metrics.overallAvgConsumption !== null
                  ? 'Média histórica (sem trecho no mês)'
                  : 'Requer ao menos 2 abastecimentos'}
            </p>
          </div>

          {/* Card 5: Custo médio por quilômetro */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Custo médio por quilômetro
              </span>
              <span className="w-8 h-8 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                <TrendingUp className="w-4 h-4" />
              </span>
            </div>
            <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums mt-2.5">
              {displayCostPerKm !== null
                ? `${formatCurrency(displayCostPerKm)}/km`
                : '—'}
            </div>
            <p className="text-xs text-slate-500 mt-2 font-mono tabular-nums">
              {metrics.monthAvgCostPerKm !== null
                ? `Média geral: ${formatCurrency(metrics.overallAvgCostPerKm)}/km`
                : metrics.overallAvgCostPerKm !== null
                  ? 'Base histórica do veículo'
                  : 'Calculado após 2º abastecimento'}
            </p>
          </div>

          {/* Card 6: Preço médio por litro */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Preço médio por litro
              </span>
              <span className="w-8 h-8 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
                <Fuel className="w-4 h-4" />
              </span>
            </div>
            <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums mt-2.5">
              {displayPricePerLiter !== null
                ? `${formatCurrency(displayPricePerLiter)}/L`
                : '—'}
            </div>
            <p className="text-xs text-slate-500 mt-2 font-mono tabular-nums">
              {metrics.monthAvgPricePerLiter !== null
                ? `Média paga em ${metrics.monthLabel}`
                : metrics.latestRefueling
                  ? `Último registro em ${formatDateBR(metrics.latestRefueling.date)}`
                  : 'Nenhum abastecimento registrado'}
            </p>
          </div>
        </div>
      </section>

      {/* Último Abastecimento (without nested boxes) + Consumo Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Último abastecimento */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div>
            <div className="flex items-center justify-between gap-3 mb-4">
              <h2 className="font-display text-base font-semibold text-slate-900">
                Último abastecimento
              </h2>
              <button
                type="button"
                onClick={handleNavigateHistory}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 transition-colors whitespace-nowrap shrink-0"
              >
                Ver histórico
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {!metrics.latestRefueling ? (
              <div className="py-10 text-center border border-dashed border-slate-200 bg-slate-50/50 rounded-xl px-4">
                <p className="text-sm text-slate-600">
                  Nenhum abastecimento registrado para este veículo ainda.
                </p>
                <button
                  type="button"
                  onClick={onAddRefueling}
                  className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Registrar 1º abastecimento
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                <div className="flex items-start justify-between gap-3 pb-4">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 truncate">
                      {metrics.latestRefueling.station || 'Posto não informado'}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 mt-1">
                      <span className="font-mono tabular-nums">
                        {formatDateBR(metrics.latestRefueling.date)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{metrics.latestRefueling.fuelType}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {metrics.latestRefueling.fullTank
                          ? 'Tanque completo'
                          : 'Abastecimento parcial'}
                      </span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono text-lg font-bold text-slate-900 tabular-nums">
                      {formatCurrency(metrics.latestRefueling.totalPaid)}
                    </div>
                    <div className="font-mono text-xs text-slate-500 tabular-nums">
                      {formatDecimal(metrics.latestRefueling.liters)} L ·{' '}
                      {formatCurrency(metrics.latestRefueling.pricePerLiter)}/L
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 py-4">
                  <div>
                    <div className="text-xs text-slate-500">Quilometragem</div>
                    <div className="font-mono text-sm font-semibold text-slate-900 tabular-nums mt-1">
                      {formatKm(metrics.latestRefueling.odometerKm)}
                    </div>
                    {metrics.latestRefueling.previousOdometerKm !== null && (
                      <div className="font-mono text-xs text-slate-400 tabular-nums mt-0.5">
                        Anterior:{' '}
                        {formatKm(metrics.latestRefueling.previousOdometerKm)}
                      </div>
                    )}
                  </div>

                  <div>
                    <div className="text-xs text-slate-500">
                      Distância percorrida
                    </div>
                    <div className="font-mono text-sm font-semibold text-slate-900 tabular-nums mt-1">
                      {metrics.latestRefueling.distanceKm !== null
                        ? formatKm(metrics.latestRefueling.distanceKm)
                        : 'Primeiro registro'}
                    </div>
                    <div className="font-mono text-xs text-slate-400 tabular-nums mt-0.5">
                      {metrics.latestRefueling.costPerKm !== null
                        ? `${formatCurrency(metrics.latestRefueling.costPerKm)}/km`
                        : 'Aguardando próximo'}
                    </div>
                  </div>
                </div>

                <div className="pt-4 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-medium text-slate-700">
                      Consumo obtido no trecho
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {metrics.latestRefueling.isFirstRecord
                        ? 'Sem histórico anterior para cálculo'
                        : metrics.latestRefueling.isEstimated
                          ? 'Estimado (envolve abastecimento parcial)'
                          : 'Medição precisa (tanque completo)'}
                    </div>
                  </div>
                  <div className="font-mono text-xl font-bold text-emerald-600 tabular-nums shrink-0">
                    {metrics.latestRefueling.consumptionKmPerL !== null
                      ? `${formatDecimal(metrics.latestRefueling.consumptionKmPerL)} km/l`
                      : '—'}
                  </div>
                </div>

                {metrics.latestRefueling.notes && (
                  <p className="text-xs text-slate-600 flex items-start gap-2 pt-3">
                    <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                    <span>{metrics.latestRefueling.notes}</span>
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Mini Chart */}
        <div className="lg:col-span-7 flex flex-col">
          <TrendLineChart
            title="Evolução recente do consumo"
            subtitle="Últimos trechos medidos em km/l (pontos vazados indicam estimativa parcial)"
            data={recentConsumptionChart}
            unit="km/l"
            accentColor="#10B981"
            valueFormatter={formatConsumptionValue}
            emptyMessage="Registre pelo menos 2 abastecimentos para visualizar a curva de consumo."
          />
          {monthlySpendChart.length > 0 && (
            <div className="mt-3 flex items-center justify-between px-1">
              <span className="text-xs text-slate-500">
                Gráficos completos com filtros por mês, trimestre, semestre e
                ano estão disponíveis na aba Relatórios.
              </span>
              <button
                type="button"
                onClick={handleNavigateReports}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 transition-colors whitespace-nowrap shrink-0 ml-3"
              >
                Abrir relatórios
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Alertas e Indicadores */}
      <section aria-label="Alertas e indicadores">
        <div className="flex items-center justify-between mb-3.5">
          <h2 className="font-display text-base font-semibold text-slate-900 flex items-center gap-2">
            <Bell className="w-4 h-4 text-blue-600" />
            Alertas e indicadores
          </h2>
          <span className="text-xs text-slate-500 font-mono tabular-nums">
            {alerts.length}{' '}
            {alerts.length === 1 ? 'alerta ativo' : 'alertas ativos'}
          </span>
        </div>

        {alerts.length === 0 ? (
          <div className="bg-emerald-50/60 border border-emerald-200 rounded-2xl p-4 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Desempenho dentro do padrão esperado
              </p>
              <p className="text-xs text-slate-600 mt-0.5">
                Consumo, preço do combustível, gasto mensal e frequência de
                abastecimento estão normais para {vehicle.name}.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {alerts.map((alert) => (
              <AlertCard
                key={alert.id}
                alert={alert}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
});
