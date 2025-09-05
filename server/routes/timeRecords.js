const express = require('express');
const moment = require('moment');
const { dbQuery, dbRun, dbGet } = require('../database');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Obtener registros de tiempo (admin ve todos, empleada ve solo los suyos)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { employee_id, start_date, end_date, period } = req.query;
    let query = `
      SELECT tr.*, u.name as employee_name, u.hourly_rate 
      FROM time_records tr 
      JOIN users u ON tr.user_id = u.id 
      WHERE 1=1
    `;
    let params = [];

    // Si es empleada, solo puede ver sus propios registros
    if (req.user.role === 'employee') {
      query += ' AND tr.user_id = ?';
      params.push(req.user.id);
    } else if (employee_id) {
      // Admin puede filtrar por empleada específica
      query += ' AND tr.user_id = ?';
      params.push(employee_id);
    }

    // Filtros de fecha
    if (start_date) {
      query += ' AND tr.work_date >= ?';
      params.push(start_date);
    }
    if (end_date) {
      query += ' AND tr.work_date <= ?';
      params.push(end_date);
    }

    // Filtros por período
    if (period) {
      const now = moment();
      switch (period) {
        case 'week':
          query += ' AND tr.work_date >= ?';
          params.push(now.startOf('week').format('YYYY-MM-DD'));
          break;
        case 'biweek':
          const twoWeeksAgo = now.clone().subtract(2, 'weeks');
          query += ' AND tr.work_date >= ?';
          params.push(twoWeeksAgo.format('YYYY-MM-DD'));
          break;
        case 'month':
          query += ' AND tr.work_date >= ?';
          params.push(now.startOf('month').format('YYYY-MM-DD'));
          break;
      }
    }

    query += ' ORDER BY tr.work_date DESC, tr.created_at DESC';

    const records = await dbQuery(query, params);
    res.json(records);
  } catch (error) {
    console.error('Error fetching time records:', error);
    res.status(500).json({ error: 'Error al obtener registros de tiempo' });
  }
});

// Marcar entrada/salida
router.post('/clock', authenticateToken, async (req, res) => {
  try {
    const { work_date, clock_time } = req.body;
    const userId = req.user.id;

    if (!work_date || !clock_time) {
      return res.status(400).json({ error: 'Fecha y hora son requeridas' });
    }

    // Verificar si ya existe un registro para esa fecha
    const existingRecord = await dbGet(
      'SELECT * FROM time_records WHERE user_id = ? AND work_date = ?',
      [userId, work_date]
    );

    if (existingRecord) {
      // Si ya hay una entrada, marcar salida
      if (existingRecord.clock_out) {
        return res.status(400).json({ error: 'Ya se registró la salida para esta fecha' });
      }

      // Calcular horas trabajadas
      const clockInTime = moment(`${work_date} ${existingRecord.clock_in}`);
      const clockOutTime = moment(`${work_date} ${clock_time}`);
      const totalHours = clockOutTime.diff(clockInTime, 'hours', true);

      if (totalHours < 0) {
        return res.status(400).json({ error: 'La hora de salida no puede ser anterior a la entrada' });
      }

      // Obtener tarifa por hora
      const user = await dbGet('SELECT hourly_rate FROM users WHERE id = ?', [userId]);
      const payment = totalHours * user.hourly_rate;

      await dbRun(
        'UPDATE time_records SET clock_out = ?, total_hours = ?, payment = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [clock_time, totalHours, payment, existingRecord.id]
      );

      res.json({
        message: 'Salida registrada exitosamente',
        total_hours: totalHours,
        payment: payment
      });
    } else {
      // Crear nuevo registro de entrada
      await dbRun(
        'INSERT INTO time_records (user_id, work_date, clock_in) VALUES (?, ?, ?)',
        [userId, work_date, clock_time]
      );

      res.json({ message: 'Entrada registrada exitosamente' });
    }
  } catch (error) {
    console.error('Error clocking in/out:', error);
    res.status(500).json({ error: 'Error al registrar entrada/salida' });
  }
});

// Obtener resumen de pagos
router.get('/summary', authenticateToken, async (req, res) => {
  try {
    const { period = 'month' } = req.query;
    let dateFilter = '';
    let params = [req.user.id];

    const now = moment();
    switch (period) {
      case 'week':
        dateFilter = 'AND tr.work_date >= ?';
        params.push(now.startOf('week').format('YYYY-MM-DD'));
        break;
      case 'biweek':
        const twoWeeksAgo = now.clone().subtract(2, 'weeks');
        dateFilter = 'AND tr.work_date >= ?';
        params.push(twoWeeksAgo.format('YYYY-MM-DD'));
        break;
      case 'month':
        dateFilter = 'AND tr.work_date >= ?';
        params.push(now.startOf('month').format('YYYY-MM-DD'));
        break;
    }

    const query = `
      SELECT 
        COUNT(*) as total_days,
        SUM(tr.total_hours) as total_hours,
        SUM(tr.payment) as total_payment,
        AVG(tr.total_hours) as avg_hours_per_day
      FROM time_records tr 
      WHERE tr.user_id = ? ${dateFilter}
    `;

    const summary = await dbGet(query, params);
    
    res.json({
      period,
      total_days: summary.total_days || 0,
      total_hours: summary.total_hours || 0,
      total_payment: summary.total_payment || 0,
      avg_hours_per_day: summary.avg_hours_per_day || 0
    });
  } catch (error) {
    console.error('Error fetching summary:', error);
    res.status(500).json({ error: 'Error al obtener resumen' });
  }
});

// Obtener estadísticas para admin
router.get('/admin/stats', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { period = 'month' } = req.query;
    let dateFilter = '';
    let params = [];

    const now = moment();
    switch (period) {
      case 'week':
        dateFilter = 'WHERE tr.work_date >= ?';
        params.push(now.startOf('week').format('YYYY-MM-DD'));
        break;
      case 'biweek':
        const twoWeeksAgo = now.clone().subtract(2, 'weeks');
        dateFilter = 'WHERE tr.work_date >= ?';
        params.push(twoWeeksAgo.format('YYYY-MM-DD'));
        break;
      case 'month':
        dateFilter = 'WHERE tr.work_date >= ?';
        params.push(now.startOf('month').format('YYYY-MM-DD'));
        break;
    }

    const query = `
      SELECT 
        COUNT(DISTINCT tr.user_id) as active_employees,
        COUNT(*) as total_records,
        SUM(tr.total_hours) as total_hours,
        SUM(tr.payment) as total_payments,
        AVG(tr.total_hours) as avg_hours_per_day
      FROM time_records tr 
      ${dateFilter}
    `;

    const stats = await dbGet(query, params);
    
    // Obtener top empleadas por horas
    const topEmployeesQuery = `
      SELECT u.name, SUM(tr.total_hours) as total_hours, SUM(tr.payment) as total_payment
      FROM time_records tr 
      JOIN users u ON tr.user_id = u.id 
      ${dateFilter}
      GROUP BY tr.user_id, u.name 
      ORDER BY total_hours DESC 
      LIMIT 5
    `;

    const topEmployees = await dbQuery(topEmployeesQuery, params);

    res.json({
      period,
      ...stats,
      top_employees: topEmployees
    });
  } catch (error) {
    console.error('Error fetching admin stats:', error);
    res.status(500).json({ error: 'Error al obtener estadísticas' });
  }
});

module.exports = router;
