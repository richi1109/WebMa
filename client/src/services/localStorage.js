// Servicio para manejar datos en localStorage
class LocalStorageService {
  constructor() {
    this.USERS_KEY = 'webma_users';
    this.TIME_RECORDS_KEY = 'webma_time_records';
    this.CURRENT_USER_KEY = 'webma_current_user';
    
    // Inicializar datos por defecto si no existen
    this.initializeDefaultData();
  }

  // Inicializar datos por defecto
  initializeDefaultData() {
    const users = this.getUsers();
    if (users.length === 0) {
      // Crear usuario administrador por defecto
      const adminUser = {
        id: 1,
        name: 'Administrador',
        email: 'admin@example.com',
        password: 'admin123', // En una app real, esto estaría hasheado
        role: 'admin',
        hourly_rate: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      
      this.saveUsers([adminUser]);
    }
  }

  // Métodos para usuarios
  getUsers() {
    try {
      const users = localStorage.getItem(this.USERS_KEY);
      return users ? JSON.parse(users) : [];
    } catch (error) {
      console.error('Error al obtener usuarios:', error);
      return [];
    }
  }

  saveUsers(users) {
    try {
      localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
    } catch (error) {
      console.error('Error al guardar usuarios:', error);
    }
  }

  getUserById(id) {
    const users = this.getUsers();
    return users.find(user => user.id === parseInt(id));
  }

  getUserByEmail(email) {
    const users = this.getUsers();
    return users.find(user => user.email === email);
  }

  addUser(userData) {
    const users = this.getUsers();
    const newUser = {
      id: Date.now(), // ID simple basado en timestamp
      ...userData,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    users.push(newUser);
    this.saveUsers(users);
    return newUser;
  }

  updateUser(id, userData) {
    const users = this.getUsers();
    const userIndex = users.findIndex(user => user.id === parseInt(id));
    if (userIndex !== -1) {
      users[userIndex] = {
        ...users[userIndex],
        ...userData,
        updated_at: new Date().toISOString()
      };
      this.saveUsers(users);
      return users[userIndex];
    }
    return null;
  }

  deleteUser(id) {
    const users = this.getUsers();
    const filteredUsers = users.filter(user => user.id !== parseInt(id));
    this.saveUsers(filteredUsers);
    
    // También eliminar registros de tiempo del usuario
    const timeRecords = this.getTimeRecords();
    const filteredRecords = timeRecords.filter(record => record.user_id !== parseInt(id));
    this.saveTimeRecords(filteredRecords);
  }

  // Métodos para registros de tiempo
  getTimeRecords() {
    try {
      const records = localStorage.getItem(this.TIME_RECORDS_KEY);
      return records ? JSON.parse(records) : [];
    } catch (error) {
      console.error('Error al obtener registros de tiempo:', error);
      return [];
    }
  }

  saveTimeRecords(records) {
    try {
      localStorage.setItem(this.TIME_RECORDS_KEY, JSON.stringify(records));
    } catch (error) {
      console.error('Error al guardar registros de tiempo:', error);
    }
  }

  getTimeRecordsByUserId(userId) {
    const records = this.getTimeRecords();
    return records.filter(record => record.user_id === parseInt(userId));
  }

  getTimeRecordById(id) {
    const records = this.getTimeRecords();
    return records.find(record => record.id === parseInt(id));
  }

  addTimeRecord(recordData) {
    const records = this.getTimeRecords();
    const newRecord = {
      id: Date.now(),
      ...recordData,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    records.push(newRecord);
    this.saveTimeRecords(records);
    return newRecord;
  }

  updateTimeRecord(id, recordData) {
    const records = this.getTimeRecords();
    const recordIndex = records.findIndex(record => record.id === parseInt(id));
    if (recordIndex !== -1) {
      records[recordIndex] = {
        ...records[recordIndex],
        ...recordData,
        updated_at: new Date().toISOString()
      };
      this.saveTimeRecords(records);
      return records[recordIndex];
    }
    return null;
  }

  deleteTimeRecord(id) {
    const records = this.getTimeRecords();
    const filteredRecords = records.filter(record => record.id !== parseInt(id));
    this.saveTimeRecords(filteredRecords);
  }

  // Métodos para autenticación
  setCurrentUser(user) {
    try {
      localStorage.setItem(this.CURRENT_USER_KEY, JSON.stringify(user));
    } catch (error) {
      console.error('Error al guardar usuario actual:', error);
    }
  }

  getCurrentUser() {
    try {
      const user = localStorage.getItem(this.CURRENT_USER_KEY);
      return user ? JSON.parse(user) : null;
    } catch (error) {
      console.error('Error al obtener usuario actual:', error);
      return null;
    }
  }

  clearCurrentUser() {
    localStorage.removeItem(this.CURRENT_USER_KEY);
  }

  // Métodos para reportes
  getTimeRecordsByDateRange(startDate, endDate) {
    const records = this.getTimeRecords();
    return records.filter(record => {
      const recordDate = new Date(record.work_date);
      return recordDate >= new Date(startDate) && recordDate <= new Date(endDate);
    });
  }

  getTimeRecordsByUserAndDateRange(userId, startDate, endDate) {
    const records = this.getTimeRecords();
    return records.filter(record => {
      const recordDate = new Date(record.work_date);
      return record.user_id === parseInt(userId) && 
             recordDate >= new Date(startDate) && 
             recordDate <= new Date(endDate);
    });
  }

  // Calcular totales
  calculateTotalHours(records) {
    return records.reduce((total, record) => total + (record.total_hours || 0), 0);
  }

  calculateTotalPayment(records) {
    return records.reduce((total, record) => total + (record.payment || 0), 0);
  }

  // Exportar datos
  exportData() {
    return {
      users: this.getUsers(),
      timeRecords: this.getTimeRecords(),
      exportDate: new Date().toISOString()
    };
  }

  // Importar datos
  importData(data) {
    if (data.users) {
      this.saveUsers(data.users);
    }
    if (data.timeRecords) {
      this.saveTimeRecords(data.timeRecords);
    }
  }
}

export default new LocalStorageService();
