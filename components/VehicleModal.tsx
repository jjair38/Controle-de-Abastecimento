'use client';

import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { FuelType, Vehicle } from '@/lib/types';

interface VehicleModalProps {
  isOpen: boolean;
  editingVehicle: Vehicle | null;
  onClose: () => void;
  onSave: (data: Omit<Vehicle, 'id' | 'createdAt'>, existingId?: string) => void;
}

const FUEL_OPTIONS: FuelType[] = ['Gasolina', 'Etanol', 'Diesel', 'GNV'];

export function VehicleModal({
  isOpen,
  editingVehicle,
  onClose,
  onSave,
}: VehicleModalProps) {
  if (!isOpen) return null;

  return (
    <VehicleModalForm
      key={editingVehicle?.id ?? 'new'}
      editingVehicle={editingVehicle}
      onClose={onClose}
      onSave={onSave}
    />
  );
}

function VehicleModalForm({
  editingVehicle,
  onClose,
  onSave,
}: Omit<VehicleModalProps, 'isOpen'>) {
  const [name, setName] = useState(editingVehicle?.name ?? '');
  const [brand, setBrand] = useState(editingVehicle?.brand ?? '');
  const [year, setYear] = useState(
    String(editingVehicle?.year ?? new Date().getFullYear())
  );
  const [defaultFuel, setDefaultFuel] = useState<FuelType>(
    editingVehicle?.defaultFuel ?? 'Gasolina'
  );
  const [currentOdometer, setCurrentOdometer] = useState(
    editingVehicle ? String(editingVehicle.currentOdometer) : ''
  );
  const [tankCapacity, setTankCapacity] = useState(
    editingVehicle?.tankCapacity !== undefined
      ? String(editingVehicle.tankCapacity)
      : ''
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    const trimmedBrand = brand.trim();
    const parsedYear = Number(year);
    const parsedOdometer = Number(currentOdometer.replace(',', '.'));
    const parsedTank = tankCapacity.trim()
      ? Number(tankCapacity.replace(',', '.'))
      : undefined;

    if (!trimmedName) {
      setError('Informe o nome ou modelo do veículo.');
      return;
    }
    if (!trimmedBrand) {
      setError('Informe a marca do veículo.');
      return;
    }
    if (
      !Number.isInteger(parsedYear) ||
      parsedYear < 1950 ||
      parsedYear > new Date().getFullYear() + 1
    ) {
      setError('Informe um ano válido para o veículo.');
      return;
    }
    if (
      currentOdometer.trim() === '' ||
      Number.isNaN(parsedOdometer) ||
      parsedOdometer < 0
    ) {
      setError('A quilometragem atual deve ser um número igual ou maior que zero.');
      return;
    }
    if (parsedTank !== undefined && (Number.isNaN(parsedTank) || parsedTank <= 0)) {
      setError('A capacidade do tanque deve ser maior que zero.');
      return;
    }

    onSave(
      {
        name: trimmedName,
        brand: trimmedBrand,
        year: parsedYear,
        defaultFuel,
        currentOdometer: Math.round(parsedOdometer),
        tankCapacity: parsedTank,
      },
      editingVehicle?.id
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="vehicle-modal-title"
    >
      <div className="w-full max-w-lg bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2
              id="vehicle-modal-title"
              className="font-display text-lg font-semibold text-slate-900"
            >
              {editingVehicle ? 'Editar veículo' : 'Cadastrar veículo'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Dados isolados por veículo para cálculo exato de consumo e custos.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            aria-label="Fechar janela"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Marca *
              </label>
              <input
                type="text"
                maxLength={60}
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="Ex: Honda"
                className="w-full h-11 px-3.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Nome ou modelo *
              </label>
              <input
                type="text"
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Civic Touring"
                className="w-full h-11 px-3.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Ano *
              </label>
              <input
                type="number"
                min={1950}
                max={new Date().getFullYear() + 1}
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 font-mono tabular-nums focus:outline-none focus:border-blue-600"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Combustível padrão *
              </label>
              <select
                value={defaultFuel}
                onChange={(e) => setDefaultFuel(e.target.value as FuelType)}
                className="w-full h-11 px-3.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-blue-600"
              >
                {FUEL_OPTIONS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Quilometragem atual (km) *
              </label>
              <input
                type="number"
                min={0}
                max={10000000}
                step="1"
                value={currentOdometer}
                onChange={(e) => setCurrentOdometer(e.target.value)}
                placeholder="Ex: 50000"
                className="w-full h-11 px-3.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 font-mono tabular-nums placeholder-slate-400 focus:outline-none focus:border-blue-600"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Capacidade do tanque (L) — opcional
              </label>
              <input
                type="number"
                min={1}
                max={2000}
                step="0.5"
                value={tankCapacity}
                onChange={(e) => setTankCapacity(e.target.value)}
                placeholder="Ex: 56"
                className="w-full h-11 px-3.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 font-mono tabular-nums placeholder-slate-400 focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
            >
              {editingVehicle ? 'Salvar alterações' : 'Cadastrar veículo'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
