import { useState, useEffect } from 'react';
import apiService from '../services/api';

// Hook para manejar llamadas a la API
export const useApi = (apiCall, dependencies = []) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        const result = await apiCall();
        setData(result);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, dependencies);

  return { data, loading, error };
};

// Hook para operaciones CRUD de empleados
export const useEmployees = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await apiService.getEmployees();
      setEmployees(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const createEmployee = async (employeeData) => {
    try {
      const newEmployee = await apiService.createEmployee(employeeData);
      setEmployees(prev => [...prev, newEmployee]);
      return { success: true, data: newEmployee };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const updateEmployee = async (id, employeeData) => {
    try {
      const updatedEmployee = await apiService.updateEmployee(id, employeeData);
      setEmployees(prev => 
        prev.map(emp => emp.id === id ? updatedEmployee : emp)
      );
      return { success: true, data: updatedEmployee };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const deleteEmployee = async (id) => {
    try {
      await apiService.deleteEmployee(id);
      setEmployees(prev => prev.filter(emp => emp.id !== id));
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  return {
    employees,
    loading,
    error,
    createEmployee,
    updateEmployee,
    deleteEmployee,
    refetch: fetchEmployees
  };
};

// Hook para operaciones CRUD de registros de tiempo
export const useTimeRecords = (userId = null) => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchRecords = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await apiService.getTimeRecords(userId);
      setRecords(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const createRecord = async (recordData) => {
    try {
      const newRecord = await apiService.createTimeRecord(recordData);
      setRecords(prev => [...prev, newRecord]);
      return { success: true, data: newRecord };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const updateRecord = async (id, recordData) => {
    try {
      const updatedRecord = await apiService.updateTimeRecord(id, recordData);
      setRecords(prev => 
        prev.map(record => record.id === id ? updatedRecord : record)
      );
      return { success: true, data: updatedRecord };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const deleteRecord = async (id) => {
    try {
      await apiService.deleteTimeRecord(id);
      setRecords(prev => prev.filter(record => record.id !== id));
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  useEffect(() => {
    fetchRecords();
  }, [userId]);

  return {
    records,
    loading,
    error,
    createRecord,
    updateRecord,
    deleteRecord,
    refetch: fetchRecords
  };
};

// Hook para estadísticas del dashboard
export const useDashboardStats = () => {
  return useApi(() => apiService.getDashboardStats());
};

// Hook para reportes
export const useReports = (startDate, endDate, userId = null) => {
  return useApi(
    () => apiService.getReportsSummary(startDate, endDate, userId),
    [startDate, endDate, userId]
  );
};
