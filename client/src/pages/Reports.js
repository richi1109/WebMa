import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Download, 
  FileText, 
  FileSpreadsheet,
  Calendar,
  Users,
  TrendingUp,
  DollarSign
} from 'lucide-react';

const Reports = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    employee_id: '',
    start_date: '',
    end_date: '',
    period: 'month'
  });

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const response = await axios.get('/api/employees');
      setEmployees(response.data);
    } catch (error) {
      console.error('Error fetching employees:', error);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const exportToPDF = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) {
          params.append(key, value);
        }
      });

      const response = await axios.get(`/api/reports/pdf?${params.toString()}`, {
        responseType: 'blob'
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `reporte_horas_${new Date().toISOString().split('T')[0]}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Error exporting PDF:', error);
      alert('Error al generar el reporte PDF');
    } finally {
      setLoading(false);
    }
  };

  const exportToExcel = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) {
          params.append(key, value);
        }
      });

      const response = await axios.get(`/api/reports/excel?${params.toString()}`, {
        responseType: 'blob'
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `reporte_horas_${new Date().toISOString().split('T')[0]}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Error exporting Excel:', error);
      alert('Error al generar el reporte Excel');
    } finally {
      setLoading(false);
    }
  };

  const getReportTitle = () => {
    if (filters.employee_id) {
      const employee = employees.find(emp => emp.id === parseInt(filters.employee_id));
      return employee ? `Reporte de ${employee.name}` : 'Reporte de Empleada';
    }
    
    if (filters.period) {
      const periodNames = {
        week: 'Esta semana',
        biweek: 'Últimas 2 semanas',
        month: 'Este mes'
      };
      return `Reporte - ${periodNames[filters.period]}`;
    }
    
    if (filters.start_date && filters.end_date) {
      return `Reporte del ${new Date(filters.start_date).toLocaleDateString('es-MX')} al ${new Date(filters.end_date).toLocaleDateString('es-MX')}`;
    }
    
    return 'Reporte General';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900">Reportes</h1>
          <p className="text-secondary-600">
            Genera reportes detallados de horas trabajadas y pagos
          </p>
        </div>
      </div>

      {/* Configuración del reporte */}
      <div className="card p-6">
        <div className="flex items-center mb-6">
          <FileText className="h-6 w-6 text-primary-600 mr-3" />
          <h2 className="text-lg font-semibold text-secondary-900">
            Configurar Reporte
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {/* Empleada */}
          <div>
            <label className="block text-sm font-medium text-secondary-700 mb-2">
              Empleada
            </label>
            <select
              value={filters.employee_id}
              onChange={(e) => handleFilterChange('employee_id', e.target.value)}
              className="input-field"
            >
              <option value="">Todas las empleadas</option>
              {employees.map(employee => (
                <option key={employee.id} value={employee.id}>
                  {employee.name}
                </option>
              ))}
            </select>
          </div>

          {/* Período */}
          <div>
            <label className="block text-sm font-medium text-secondary-700 mb-2">
              Período
            </label>
            <select
              value={filters.period}
              onChange={(e) => handleFilterChange('period', e.target.value)}
              className="input-field"
            >
              <option value="">Seleccionar período</option>
              <option value="week">Esta semana</option>
              <option value="biweek">Últimas 2 semanas</option>
              <option value="month">Este mes</option>
            </select>
          </div>

          {/* Fecha inicio */}
          <div>
            <label className="block text-sm font-medium text-secondary-700 mb-2">
              Fecha inicio
            </label>
            <input
              type="date"
              value={filters.start_date}
              onChange={(e) => handleFilterChange('start_date', e.target.value)}
              className="input-field"
            />
          </div>

          {/* Fecha fin */}
          <div>
            <label className="block text-sm font-medium text-secondary-700 mb-2">
              Fecha fin
            </label>
            <input
              type="date"
              value={filters.end_date}
              onChange={(e) => handleFilterChange('end_date', e.target.value)}
              className="input-field"
            />
          </div>
        </div>

        {/* Resumen del reporte */}
        <div className="bg-secondary-50 rounded-lg p-4 mb-6">
          <h3 className="text-sm font-medium text-secondary-900 mb-2">
            Resumen del reporte:
          </h3>
          <p className="text-sm text-secondary-600">
            {getReportTitle()}
          </p>
        </div>

        {/* Botones de exportación */}
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={exportToPDF}
            disabled={loading}
            className="btn-primary flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
            ) : (
              <FileText className="h-4 w-4 mr-2" />
            )}
            {loading ? 'Generando...' : 'Exportar PDF'}
          </button>
          
          <button
            onClick={exportToExcel}
            disabled={loading}
            className="btn-secondary flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-secondary-600 mr-2"></div>
            ) : (
              <FileSpreadsheet className="h-4 w-4 mr-2" />
            )}
            {loading ? 'Generando...' : 'Exportar Excel'}
          </button>
        </div>
      </div>

      {/* Información sobre los reportes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card p-6">
          <div className="flex items-center mb-4">
            <FileText className="h-8 w-8 text-blue-600 mr-3" />
            <h3 className="text-lg font-semibold text-secondary-900">
              Reporte PDF
            </h3>
          </div>
          <ul className="text-sm text-secondary-600 space-y-2">
            <li>• Formato profesional y fácil de imprimir</li>
            <li>• Incluye resumen de totales por empleada</li>
            <li>• Detalle de cada registro de horas</li>
            <li>• Ideal para archivo físico</li>
          </ul>
        </div>

        <div className="card p-6">
          <div className="flex items-center mb-4">
            <FileSpreadsheet className="h-8 w-8 text-green-600 mr-3" />
            <h3 className="text-lg font-semibold text-secondary-900">
              Reporte Excel
            </h3>
          </div>
          <ul className="text-sm text-secondary-600 space-y-2">
            <li>• Formato de hoja de cálculo</li>
            <li>• Fácil de manipular y analizar</li>
            <li>• Incluye hoja de resumen</li>
            <li>• Ideal para análisis de datos</li>
          </ul>
        </div>
      </div>

      {/* Tipos de reportes disponibles */}
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-secondary-900 mb-4">
          Tipos de Reportes Disponibles
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-start space-x-3">
            <Calendar className="h-6 w-6 text-primary-600 mt-1" />
            <div>
              <h4 className="font-medium text-secondary-900">Por Período</h4>
              <p className="text-sm text-secondary-600">
                Reportes semanales, quincenales o mensuales
              </p>
            </div>
          </div>
          
          <div className="flex items-start space-x-3">
            <Users className="h-6 w-6 text-primary-600 mt-1" />
            <div>
              <h4 className="font-medium text-secondary-900">Por Empleada</h4>
              <p className="text-sm text-secondary-600">
                Historial completo de una empleada específica
              </p>
            </div>
          </div>
          
          <div className="flex items-start space-x-3">
            <TrendingUp className="h-6 w-6 text-primary-600 mt-1" />
            <div>
              <h4 className="font-medium text-secondary-900">Personalizado</h4>
              <p className="text-sm text-secondary-600">
                Define fechas específicas para el reporte
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
