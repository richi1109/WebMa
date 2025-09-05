import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { 
  Clock, 
  Calendar, 
  Play, 
  Square, 
  CheckCircle,
  AlertCircle,
  Clock as ClockIcon
} from 'lucide-react';

const TimeTracking = () => {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [todayRecord, setTodayRecord] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  useEffect(() => {
    // Actualizar la hora cada segundo
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    fetchTodayRecord();
  }, [selectedDate]);

  const fetchTodayRecord = async () => {
    try {
      const response = await axios.get(`/api/time-records?start_date=${selectedDate}&end_date=${selectedDate}`);
      if (response.data.length > 0) {
        setTodayRecord(response.data[0]);
      } else {
        setTodayRecord(null);
      }
    } catch (error) {
      console.error('Error fetching today record:', error);
    }
  };

  const handleClockInOut = async () => {
    try {
      setLoading(true);
      setMessage('');
      
      const clockTime = currentTime.toTimeString().substring(0, 5);
      
      const response = await axios.post('/api/time-records/clock', {
        work_date: selectedDate,
        clock_time: clockTime
      });

      setMessage(response.data.message);
      setMessageType('success');
      
      // Actualizar el registro del día
      await fetchTodayRecord();
      
      // Limpiar mensaje después de 3 segundos
      setTimeout(() => {
        setMessage('');
        setMessageType('');
      }, 3000);
      
    } catch (error) {
      console.error('Error clocking in/out:', error);
      setMessage(error.response?.data?.error || 'Error al registrar entrada/salida');
      setMessageType('error');
      
      setTimeout(() => {
        setMessage('');
        setMessageType('');
      }, 5000);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (timeString) => {
    if (!timeString) return '-';
    return timeString.substring(0, 5);
  };

  const formatHours = (hours) => {
    return hours ? hours.toFixed(2) : '0.00';
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN'
    }).format(amount);
  };

  const getButtonText = () => {
    if (!todayRecord) {
      return 'Marcar Entrada';
    } else if (!todayRecord.clock_out) {
      return 'Marcar Salida';
    } else {
      return 'Ya completado';
    }
  };

  const getButtonIcon = () => {
    if (!todayRecord) {
      return <Play className="h-4 w-4" />;
    } else if (!todayRecord.clock_out) {
      return <Square className="h-4 w-4" />;
    } else {
      return <CheckCircle className="h-4 w-4" />;
    }
  };

  const isButtonDisabled = () => {
    return loading || (todayRecord && todayRecord.clock_out);
  };

  const getStatusColor = () => {
    if (!todayRecord) return 'text-gray-500';
    if (!todayRecord.clock_out) return 'text-yellow-600';
    return 'text-green-600';
  };

  const getStatusText = () => {
    if (!todayRecord) return 'Sin registro';
    if (!todayRecord.clock_out) return 'Trabajando';
    return 'Completado';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-2xl font-bold text-secondary-900">Registro de Horas</h1>
        <p className="text-secondary-600">
          Marca tu entrada y salida para registrar las horas trabajadas
        </p>
      </div>

      {/* Información del usuario */}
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

      {/* Selector de fecha */}
      <div className="card p-6">
        <h2 className="text-lg font-semibold text-secondary-900 mb-4">
          Seleccionar Fecha
        </h2>
        <div className="flex items-center space-x-4">
          <Calendar className="h-5 w-5 text-secondary-500" />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            max={new Date().toISOString().split('T')[0]}
            className="input-field"
          />
        </div>
        <p className="text-sm text-secondary-500 mt-2">
          Selecciona la fecha en la que trabajaste o vas a trabajar
        </p>
      </div>

      {/* Reloj y estado actual */}
      <div className="card p-6">
        <div className="text-center">
          <div className="flex items-center justify-center mb-4">
            <ClockIcon className="h-8 w-8 text-primary-600 mr-3" />
            <h2 className="text-lg font-semibold text-secondary-900">
              Hora Actual
            </h2>
          </div>
          
          <div className="text-4xl font-mono font-bold text-primary-600 mb-4">
            {currentTime.toLocaleTimeString('es-MX', { 
              hour: '2-digit', 
              minute: '2-digit', 
              second: '2-digit' 
            })}
          </div>

          <div className="flex items-center justify-center space-x-2 mb-6">
            <div className={`h-3 w-3 rounded-full ${getStatusColor().replace('text-', 'bg-')}`}></div>
            <span className={`font-medium ${getStatusColor()}`}>
              {getStatusText()}
            </span>
          </div>

          {/* Botón de entrada/salida */}
          <button
            onClick={handleClockInOut}
            disabled={isButtonDisabled()}
            className={`w-full max-w-xs flex items-center justify-center space-x-2 py-4 px-6 rounded-lg font-medium text-lg transition-colors ${
              isButtonDisabled()
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : todayRecord && !todayRecord.clock_out
                ? 'bg-red-600 hover:bg-red-700 text-white'
                : 'bg-green-600 hover:bg-green-700 text-white'
            }`}
          >
            {loading ? (
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
            ) : (
              getButtonIcon()
            )}
            <span>{loading ? 'Procesando...' : getButtonText()}</span>
          </button>
        </div>
      </div>

      {/* Mensaje de estado */}
      {message && (
        <div className={`card p-4 ${
          messageType === 'success' 
            ? 'bg-green-50 border-green-200' 
            : 'bg-red-50 border-red-200'
        }`}>
          <div className="flex items-center">
            {messageType === 'success' ? (
              <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
            ) : (
              <AlertCircle className="h-5 w-5 text-red-600 mr-2" />
            )}
            <p className={`font-medium ${
              messageType === 'success' ? 'text-green-800' : 'text-red-800'
            }`}>
              {message}
            </p>
          </div>
        </div>
      )}

      {/* Resumen del día */}
      {todayRecord && (
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-secondary-900 mb-4">
            Resumen del Día
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-sm text-secondary-600">Entrada</p>
              <p className="text-lg font-semibold text-secondary-900">
                {formatTime(todayRecord.clock_in)}
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-secondary-600">Salida</p>
              <p className="text-lg font-semibold text-secondary-900">
                {formatTime(todayRecord.clock_out) || '-'}
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-secondary-600">Total Horas</p>
              <p className="text-lg font-semibold text-secondary-900">
                {formatHours(todayRecord.total_hours)}
              </p>
            </div>
          </div>
          
          {todayRecord.payment > 0 && (
            <div className="mt-4 pt-4 border-t border-secondary-200 text-center">
              <p className="text-sm text-secondary-600">Pago del Día</p>
              <p className="text-2xl font-bold text-green-600">
                {formatCurrency(todayRecord.payment)}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Instrucciones */}
      <div className="card p-6 bg-blue-50 border-blue-200">
        <h3 className="text-lg font-semibold text-blue-900 mb-3">
          Instrucciones
        </h3>
        <ul className="text-sm text-blue-800 space-y-2">
          <li>• Selecciona la fecha en la que trabajaste o vas a trabajar</li>
          <li>• Haz clic en "Marcar Entrada" cuando comiences a trabajar</li>
          <li>• Haz clic en "Marcar Salida" cuando termines de trabajar</li>
          <li>• El sistema calculará automáticamente las horas y el pago</li>
          <li>• Solo puedes marcar una entrada y una salida por día</li>
        </ul>
      </div>
    </div>
  );
};

export default TimeTracking;
