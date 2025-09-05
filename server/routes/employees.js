const express = require('express');
const bcrypt = require('bcryptjs');
const { dbQuery, dbRun, dbGet } = require('../database');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Obtener todas las empleadas (solo admin)
router.get('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const employees = await dbQuery(
      'SELECT id, name, email, hourly_rate, created_at FROM users WHERE role = ? ORDER BY name',
      ['employee']
    );
    res.json(employees);
  } catch (error) {
    console.error('Error fetching employees:', error);
    res.status(500).json({ error: 'Error al obtener empleadas' });
  }
});

// Crear nueva empleada (solo admin)
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { name, email, password, hourly_rate } = req.body;

    if (!name || !email || !password || !hourly_rate) {
      return res.status(400).json({ error: 'Todos los campos son requeridos' });
    }

    // Verificar si el email ya existe
    const existingUser = await dbGet('SELECT id FROM users WHERE email = ?', [email]);
    if (existingUser) {
      return res.status(400).json({ error: 'El email ya está registrado' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await dbRun(
      'INSERT INTO users (name, email, password, role, hourly_rate) VALUES (?, ?, ?, ?, ?)',
      [name, email, hashedPassword, 'employee', hourly_rate]
    );

    res.status(201).json({
      id: result.id,
      name,
      email,
      hourly_rate,
      message: 'Empleada creada exitosamente'
    });
  } catch (error) {
    console.error('Error creating employee:', error);
    res.status(500).json({ error: 'Error al crear empleada' });
  }
});

// Obtener empleada por ID (solo admin)
router.get('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const employee = await dbGet(
      'SELECT id, name, email, hourly_rate, created_at FROM users WHERE id = ? AND role = ?',
      [req.params.id, 'employee']
    );

    if (!employee) {
      return res.status(404).json({ error: 'Empleada no encontrada' });
    }

    res.json(employee);
  } catch (error) {
    console.error('Error fetching employee:', error);
    res.status(500).json({ error: 'Error al obtener empleada' });
  }
});

// Actualizar empleada (solo admin)
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { name, email, hourly_rate, password } = req.body;
    const employeeId = req.params.id;

    // Verificar si la empleada existe
    const existingEmployee = await dbGet(
      'SELECT id FROM users WHERE id = ? AND role = ?',
      [employeeId, 'employee']
    );

    if (!existingEmployee) {
      return res.status(404).json({ error: 'Empleada no encontrada' });
    }

    // Verificar si el email ya existe en otro usuario
    if (email) {
      const emailExists = await dbGet(
        'SELECT id FROM users WHERE email = ? AND id != ?',
        [email, employeeId]
      );
      if (emailExists) {
        return res.status(400).json({ error: 'El email ya está registrado' });
      }
    }

    let updateQuery = 'UPDATE users SET updated_at = CURRENT_TIMESTAMP';
    let params = [];

    if (name) {
      updateQuery += ', name = ?';
      params.push(name);
    }
    if (email) {
      updateQuery += ', email = ?';
      params.push(email);
    }
    if (hourly_rate !== undefined) {
      updateQuery += ', hourly_rate = ?';
      params.push(hourly_rate);
    }
    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      updateQuery += ', password = ?';
      params.push(hashedPassword);
    }

    updateQuery += ' WHERE id = ?';
    params.push(employeeId);

    await dbRun(updateQuery, params);

    res.json({ message: 'Empleada actualizada exitosamente' });
  } catch (error) {
    console.error('Error updating employee:', error);
    res.status(500).json({ error: 'Error al actualizar empleada' });
  }
});

// Eliminar empleada (solo admin)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const employeeId = req.params.id;

    // Verificar si la empleada existe
    const existingEmployee = await dbGet(
      'SELECT id FROM users WHERE id = ? AND role = ?',
      [employeeId, 'employee']
    );

    if (!existingEmployee) {
      return res.status(404).json({ error: 'Empleada no encontrada' });
    }

    // Eliminar registros de tiempo asociados
    await dbRun('DELETE FROM time_records WHERE user_id = ?', [employeeId]);
    
    // Eliminar empleada
    await dbRun('DELETE FROM users WHERE id = ?', [employeeId]);

    res.json({ message: 'Empleada eliminada exitosamente' });
  } catch (error) {
    console.error('Error deleting employee:', error);
    res.status(500).json({ error: 'Error al eliminar empleada' });
  }
});

module.exports = router;
