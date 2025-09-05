import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { 
  Clock, 
  DollarSign, 
  Users, 
  TrendingUp,
  Calendar,
  User
} from 'lucide-react';

const Dashboard = () => {
  const { user, isAdmin } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('month');

  useEffect(() => {
    fetchStats();
  }, [period]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      if (isAdmin) {
        const response = await axios.get(`/api/time-records/admin/stats?period=${period}`);
        setStats(response.data);
      } else {
        const response = await axios.get(`/api/time-records/summary?period=${period}`);
        setStats(response.data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN'
    }).format(amount);
  };

  const formatHours = (hours) => {
    return hours ? hours.toFixed(2) : '0.00';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900">
            {isAdmin ? 'Panel de Administración' : 'Mi Panel'}
          </h1>
          <p className="text-secondary-600">
            {isAdmin 
              ? 'Resumen general del sistema' 
              : `Bienvenida, ${user?.name}`
            }
          </p>
        </div>
        
        <div className="mt-4 sm:mt-0">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="input-field w-auto"
          >
            <option value="week">Esta semana</option>
            <option value="biweek">Últimas 2 semanas</option>
            <option value="month">Este mes</option>
          </select>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {isAdmin ? (
          <>
            <div className="card p-6">
              <div className="flex items-center">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Users className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-secondary-600">Empleadas Activas</p>
                  <p className="text-2xl font-bold text-secondary-900">
                    {stats?.active_employees || 0}
                  </p>
                </div>
              </div>
            </div>

            <div className="card p-6">
              <div className="flex items-center">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Clock className="h-6 w-6 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-secondary-600">Total Horas</p>
                  <p className="text-2xl font-bold text-secondary-900">
                    {formatHours(stats?.total_hours)}
                  </p>
                </div>
              </div>
            </div>

            <div className="card p-6">
              <div className="flex items-center">
                <div className="p-2 bg-yellow-100 rounded-lg">
                  <DollarSign className="h-6 w-6 text-yellow-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-secondary-600">Total Pagos</p>
                  <p className="text-2xl font-bold text-secondary-900">
                    {formatCurrency(stats?.total_payments || 0)}
                  </p>
                </div>
              </div>
            </div>

            <div className="card p-6">
              <div className="flex items-center">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <TrendingUp className="h-6 w-6 text-purple-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-secondary-600">Promedio/Día</p>
                  <p className="text-2xl font-bold text-secondary-900">
                    {formatHours(stats?.avg_hours_per_day)}
                  </p>
                </div>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="card p-6">
              <div className="flex items-center">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Calendar className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-secondary-600">Días Trabajados</p>
                  <p className="text-2xl font-bold text-secondary-900">
                    {stats?.total_days || 0}
                  </p>
                </div>
              </div>
            </div>

            <div className="card p-6">
              <div className="flex items-center">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Clock className="h-6 w-6 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-secondary-600">Total Horas</p>
                  <p className="text-2xl font-bold text-secondary-900">
                    {formatHours(stats?.total_hours)}
                  </p>
                </div>
              </div>
            </div>

            <div className="card p-6">
              <div className="flex items-center">
                <div className="p-2 bg-yellow-100 rounded-lg">
                  <DollarSign className="h-6 w-6 text-yellow-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-secondary-600">Total a Pagar</p>
                  <p className="text-2xl font-bold text-secondary-900">
                    {formatCurrency(stats?.total_payment || 0)}
                  </p>
                </div>
              </div>
            </div>

            <div className="card p-6">
              <div className="flex items-center">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <TrendingUp className="h-6 w-6 text-purple-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-secondary-600">Promedio/Día</p>
                  <p className="text-2xl font-bold text-secondary-900">
                    {formatHours(stats?.avg_hours_per_day)}
                  </p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Top Employees (solo para admin) */}
      {isAdmin && stats?.top_employees && stats.top_employees.length > 0 && (
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-secondary-900 mb-4">
            Empleadas con Más Horas
          </h2>
          <div className="space-y-3">
            {stats.top_employees.map((employee, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-secondary-50 rounded-lg">
                <div className="flex items-center">
                  <div className="h-8 w-8 bg-primary-100 rounded-full flex items-center justify-center mr-3">
                    <User className="h-4 w-4 text-primary-600" />
                  </div>
                  <span className="font-medium text-secondary-900">{employee.name}</span>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-secondary-900">
                    {formatHours(employee.total_hours)} horas
                  </p>
                  <p className="text-xs text-secondary-500">
                    {formatCurrency(employee.total_payment)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Información del usuario (solo para empleadas) */}
      {!isAdmin && (
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-secondary-900 mb-4">
            Mi Información
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-secondary-600">Nombre</p>
              <p className="font-medium text-secondary-900">{user?.name}</p>
            </div>
            <div>
              <p className="text-sm text-secondary-600">Tarifa por Hora</p>
              <p className="font-medium text-secondary-900">
                {formatCurrency(user?.hourly_rate || 0)}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
