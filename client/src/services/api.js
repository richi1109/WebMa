// Servicio API que simula llamadas al backend usando localStorage
import localStorageService from './localStorage';

class ApiService {
  constructor() {
    this.baseURL = '';
    this.isLocalMode = true; // Siempre en modo local para GitHub Pages
  }

  // Simular delay de red
  async delay(ms = 300) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Métodos de autenticación
  async login(email, password) {
    await this.delay();
    
    const user = localStorageService.getUserByEmail(email);
    if (!user) {
      throw new Error('Usuario no encontrado');
    }

    if (user.password !== password) {
      throw new Error('Contraseña incorrecta');
    }

    // Crear token simulado
    const token = btoa(JSON.stringify({ userId: user.id, email: user.email }));
    
    // Guardar usuario actual
    localStorageService.setCurrentUser(user);

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        hourly_rate: user.hourly_rate
      }
    };
  }

  async verifyToken(token) {
    await this.delay();
    
    try {
      const decoded = JSON.parse(atob(token));
      const user = localStorageService.getUserById(decoded.userId);
      
      if (!user) {
        throw new Error('Usuario no encontrado');
      }

      return {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          hourly_rate: user.hourly_rate
        }
      };
    } catch (error) {
      throw new Error('Token inválido');
    }
  }

  async register(userData) {
    await this.delay();
    
    const existingUser = localStorageService.getUserByEmail(userData.email);
    if (existingUser) {
      throw new Error('El email ya está registrado');
    }

    const newUser = localStorageService.addUser({
      ...userData,
      role: 'employee' // Por defecto es empleado
    });

    return {
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        hourly_rate: newUser.hourly_rate
      }
    };
  }

  // Métodos para empleados
  async getEmployees() {
    await this.delay();
    const users = localStorageService.getUsers();
    return users.filter(user => user.role === 'employee');
  }

  async getEmployee(id) {
    await this.delay();
    const user = localStorageService.getUserById(id);
    if (!user || user.role !== 'employee') {
      throw new Error('Empleado no encontrado');
    }
    return user;
  }

  async createEmployee(employeeData) {
    await this.delay();
    
    const existingUser = localStorageService.getUserByEmail(employeeData.email);
    if (existingUser) {
      throw new Error('El email ya está registrado');
    }

    const newEmployee = localStorageService.addUser({
      ...employeeData,
      role: 'employee'
    });

    return newEmployee;
  }

  async updateEmployee(id, employeeData) {
    await this.delay();
    
    const updatedEmployee = localStorageService.updateUser(id, employeeData);
    if (!updatedEmployee) {
      throw new Error('Empleado no encontrado');
    }

    return updatedEmployee;
  }

  async deleteEmployee(id) {
    await this.delay();
    
    const employee = localStorageService.getUserById(id);
    if (!employee || employee.role !== 'employee') {
      throw new Error('Empleado no encontrado');
    }

    localStorageService.deleteUser(id);
    return { success: true };
  }

  // Métodos para registros de tiempo
  async getTimeRecords(userId = null) {
    await this.delay();
    
    let records = localStorageService.getTimeRecords();
    
    if (userId) {
      records = records.filter(record => record.user_id === parseInt(userId));
    }

    // Agregar información del usuario a cada registro
    const users = localStorageService.getUsers();
    return records.map(record => {
      const user = users.find(u => u.id === record.user_id);
      return {
        ...record,
        user_name: user ? user.name : 'Usuario desconocido'
      };
    });
  }

  async getTimeRecord(id) {
    await this.delay();
    
    const record = localStorageService.getTimeRecordById(id);
    if (!record) {
      throw new Error('Registro no encontrado');
    }

    const user = localStorageService.getUserById(record.user_id);
    return {
      ...record,
      user_name: user ? user.name : 'Usuario desconocido'
    };
  }

  async createTimeRecord(recordData) {
    await this.delay();
    
    // Calcular horas totales si se proporcionan clock_in y clock_out
    if (recordData.clock_in && recordData.clock_out) {
      const clockIn = new Date(`2000-01-01T${recordData.clock_in}`);
      const clockOut = new Date(`2000-01-01T${recordData.clock_out}`);
      const diffMs = clockOut - clockIn;
      const diffHours = diffMs / (1000 * 60 * 60);
      recordData.total_hours = Math.max(0, diffHours);
    }

    // Calcular pago si se proporciona tarifa por hora
    if (recordData.total_hours && recordData.hourly_rate) {
      recordData.payment = recordData.total_hours * recordData.hourly_rate;
    }

    const newRecord = localStorageService.addTimeRecord(recordData);
    
    const user = localStorageService.getUserById(recordData.user_id);
    return {
      ...newRecord,
      user_name: user ? user.name : 'Usuario desconocido'
    };
  }

  async updateTimeRecord(id, recordData) {
    await this.delay();
    
    // Recalcular horas y pago si es necesario
    if (recordData.clock_in && recordData.clock_out) {
      const clockIn = new Date(`2000-01-01T${recordData.clock_in}`);
      const clockOut = new Date(`2000-01-01T${recordData.clock_out}`);
      const diffMs = clockOut - clockIn;
      const diffHours = diffMs / (1000 * 60 * 60);
      recordData.total_hours = Math.max(0, diffHours);
    }

    const updatedRecord = localStorageService.updateTimeRecord(id, recordData);
    if (!updatedRecord) {
      throw new Error('Registro no encontrado');
    }

    const user = localStorageService.getUserById(updatedRecord.user_id);
    return {
      ...updatedRecord,
      user_name: user ? user.name : 'Usuario desconocido'
    };
  }

  async deleteTimeRecord(id) {
    await this.delay();
    
    const record = localStorageService.getTimeRecordById(id);
    if (!record) {
      throw new Error('Registro no encontrado');
    }

    localStorageService.deleteTimeRecord(id);
    return { success: true };
  }

  // Métodos para reportes
  async getReportsSummary(startDate, endDate, userId = null) {
    await this.delay();
    
    let records;
    if (userId) {
      records = localStorageService.getTimeRecordsByUserAndDateRange(userId, startDate, endDate);
    } else {
      records = localStorageService.getTimeRecordsByDateRange(startDate, endDate);
    }

    const totalHours = localStorageService.calculateTotalHours(records);
    const totalPayment = localStorageService.calculateTotalPayment(records);
    const totalRecords = records.length;

    // Agrupar por usuario
    const users = localStorageService.getUsers();
    const userStats = {};
    
    records.forEach(record => {
      const user = users.find(u => u.id === record.user_id);
      const userName = user ? user.name : 'Usuario desconocido';
      
      if (!userStats[userName]) {
        userStats[userName] = {
          name: userName,
          totalHours: 0,
          totalPayment: 0,
          records: 0
        };
      }
      
      userStats[userName].totalHours += record.total_hours || 0;
      userStats[userName].totalPayment += record.payment || 0;
      userStats[userName].records += 1;
    });

    return {
      totalHours,
      totalPayment,
      totalRecords,
      userStats: Object.values(userStats),
      records
    };
  }

  async exportData() {
    await this.delay();
    return localStorageService.exportData();
  }

  async importData(data) {
    await this.delay();
    localStorageService.importData(data);
    return { success: true };
  }

  // Método para obtener estadísticas del dashboard
  async getDashboardStats() {
    await this.delay();
    
    const users = localStorageService.getUsers();
    const employees = users.filter(user => user.role === 'employee');
    const records = localStorageService.getTimeRecords();
    
    // Registros de hoy
    const today = new Date().toISOString().split('T')[0];
    const todayRecords = records.filter(record => record.work_date === today);
    
    // Registros de esta semana
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    const weekStartStr = weekStart.toISOString().split('T')[0];
    const weekRecords = records.filter(record => record.work_date >= weekStartStr);
    
    return {
      totalEmployees: employees.length,
      todayRecords: todayRecords.length,
      weekHours: localStorageService.calculateTotalHours(weekRecords),
      weekPayment: localStorageService.calculateTotalPayment(weekRecords),
      recentRecords: records
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
        .slice(0, 5)
        .map(record => {
          const user = users.find(u => u.id === record.user_id);
          return {
            ...record,
            user_name: user ? user.name : 'Usuario desconocido'
          };
        })
    };
  }
}

export default new ApiService();
