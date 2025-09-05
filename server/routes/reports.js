const express = require('express');
const moment = require('moment');
const jsPDF = require('jspdf');
const XLSX = require('xlsx');
const { dbQuery } = require('../database');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Generar reporte PDF
router.get('/pdf', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { employee_id, start_date, end_date, period } = req.query;
    
    // Construir query para obtener datos
    let query = `
      SELECT tr.*, u.name as employee_name, u.hourly_rate 
      FROM time_records tr 
      JOIN users u ON tr.user_id = u.id 
      WHERE 1=1
    `;
    let params = [];

    if (employee_id) {
      query += ' AND tr.user_id = ?';
      params.push(employee_id);
    }

    if (start_date) {
      query += ' AND tr.work_date >= ?';
      params.push(start_date);
    }
    if (end_date) {
      query += ' AND tr.work_date <= ?';
      params.push(end_date);
    }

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

    query += ' ORDER BY u.name, tr.work_date DESC';

    const records = await dbQuery(query, params);

    // Crear PDF
    const doc = new jsPDF();
    
    // Título
    doc.setFontSize(20);
    doc.text('Reporte de Horas Trabajadas', 20, 20);
    
    // Información del reporte
    doc.setFontSize(12);
    doc.text(`Generado el: ${moment().format('DD/MM/YYYY HH:mm')}`, 20, 35);
    
    if (start_date && end_date) {
      doc.text(`Período: ${moment(start_date).format('DD/MM/YYYY')} - ${moment(end_date).format('DD/MM/YYYY')}`, 20, 45);
    } else if (period) {
      doc.text(`Período: ${period}`, 20, 45);
    }

    // Tabla de datos
    let yPosition = 60;
    const pageHeight = doc.internal.pageSize.height;
    
    // Encabezados de tabla
    doc.setFontSize(10);
    doc.text('Empleada', 20, yPosition);
    doc.text('Fecha', 60, yPosition);
    doc.text('Entrada', 90, yPosition);
    doc.text('Salida', 120, yPosition);
    doc.text('Horas', 150, yPosition);
    doc.text('Pago', 170, yPosition);
    
    yPosition += 10;
    
    // Línea separadora
    doc.line(20, yPosition, 190, yPosition);
    yPosition += 5;

    let totalHours = 0;
    let totalPayment = 0;
    const employeeTotals = {};

    records.forEach((record, index) => {
      // Verificar si necesitamos nueva página
      if (yPosition > pageHeight - 30) {
        doc.addPage();
        yPosition = 20;
      }

      // Datos del registro
      doc.text(record.employee_name, 20, yPosition);
      doc.text(moment(record.work_date).format('DD/MM/YYYY'), 60, yPosition);
      doc.text(record.clock_in || '-', 90, yPosition);
      doc.text(record.clock_out || '-', 120, yPosition);
      doc.text(record.total_hours ? record.total_hours.toFixed(2) : '0.00', 150, yPosition);
      doc.text(record.payment ? `$${record.payment.toFixed(2)}` : '$0.00', 170, yPosition);

      // Acumular totales
      if (record.total_hours) {
        totalHours += record.total_hours;
        totalPayment += record.payment;
        
        if (!employeeTotals[record.employee_name]) {
          employeeTotals[record.employee_name] = { hours: 0, payment: 0 };
        }
        employeeTotals[record.employee_name].hours += record.total_hours;
        employeeTotals[record.employee_name].payment += record.payment;
      }

      yPosition += 8;
    });

    // Totales
    yPosition += 10;
    doc.setFontSize(12);
    doc.text('RESUMEN:', 20, yPosition);
    yPosition += 10;
    
    doc.setFontSize(10);
    doc.text(`Total de horas trabajadas: ${totalHours.toFixed(2)}`, 20, yPosition);
    yPosition += 8;
    doc.text(`Total de pagos: $${totalPayment.toFixed(2)}`, 20, yPosition);
    yPosition += 8;
    doc.text(`Número de registros: ${records.length}`, 20, yPosition);

    // Totales por empleada
    if (Object.keys(employeeTotals).length > 0) {
      yPosition += 15;
      doc.setFontSize(12);
      doc.text('TOTALES POR EMPLEADA:', 20, yPosition);
      yPosition += 10;
      
      doc.setFontSize(10);
      Object.entries(employeeTotals).forEach(([name, totals]) => {
        doc.text(`${name}: ${totals.hours.toFixed(2)} horas - $${totals.payment.toFixed(2)}`, 20, yPosition);
        yPosition += 8;
      });
    }

    // Enviar PDF
    const pdfBuffer = doc.output('arraybuffer');
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="reporte_horas_${moment().format('YYYY-MM-DD')}.pdf"`);
    res.send(Buffer.from(pdfBuffer));

  } catch (error) {
    console.error('Error generating PDF report:', error);
    res.status(500).json({ error: 'Error al generar reporte PDF' });
  }
});

// Generar reporte Excel
router.get('/excel', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { employee_id, start_date, end_date, period } = req.query;
    
    // Construir query (mismo que PDF)
    let query = `
      SELECT tr.*, u.name as employee_name, u.hourly_rate 
      FROM time_records tr 
      JOIN users u ON tr.user_id = u.id 
      WHERE 1=1
    `;
    let params = [];

    if (employee_id) {
      query += ' AND tr.user_id = ?';
      params.push(employee_id);
    }

    if (start_date) {
      query += ' AND tr.work_date >= ?';
      params.push(start_date);
    }
    if (end_date) {
      query += ' AND tr.work_date <= ?';
      params.push(end_date);
    }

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

    query += ' ORDER BY u.name, tr.work_date DESC';

    const records = await dbQuery(query, params);

    // Preparar datos para Excel
    const excelData = records.map(record => ({
      'Empleada': record.employee_name,
      'Fecha': moment(record.work_date).format('DD/MM/YYYY'),
      'Entrada': record.clock_in || '-',
      'Salida': record.clock_out || '-',
      'Horas Trabajadas': record.total_hours ? record.total_hours.toFixed(2) : '0.00',
      'Tarifa por Hora': `$${record.hourly_rate.toFixed(2)}`,
      'Pago': record.payment ? `$${record.payment.toFixed(2)}` : '$0.00'
    }));

    // Crear workbook
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(excelData);

    // Ajustar ancho de columnas
    ws['!cols'] = [
      { wch: 20 }, // Empleada
      { wch: 12 }, // Fecha
      { wch: 10 }, // Entrada
      { wch: 10 }, // Salida
      { wch: 15 }, // Horas Trabajadas
      { wch: 15 }, // Tarifa por Hora
      { wch: 12 }  // Pago
    ];

    XLSX.utils.book_append_sheet(wb, ws, 'Reporte de Horas');

    // Agregar hoja de resumen
    const summaryData = [];
    const employeeTotals = {};

    records.forEach(record => {
      if (record.total_hours) {
        if (!employeeTotals[record.employee_name]) {
          employeeTotals[record.employee_name] = { hours: 0, payment: 0 };
        }
        employeeTotals[record.employee_name].hours += record.total_hours;
        employeeTotals[record.employee_name].payment += record.payment;
      }
    });

    Object.entries(employeeTotals).forEach(([name, totals]) => {
      summaryData.push({
        'Empleada': name,
        'Total Horas': totals.hours.toFixed(2),
        'Total Pago': `$${totals.payment.toFixed(2)}`
      });
    });

    const summaryWs = XLSX.utils.json_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(wb, summaryWs, 'Resumen');

    // Generar buffer
    const excelBuffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

    // Enviar Excel
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="reporte_horas_${moment().format('YYYY-MM-DD')}.xlsx"`);
    res.send(excelBuffer);

  } catch (error) {
    console.error('Error generating Excel report:', error);
    res.status(500).json({ error: 'Error al generar reporte Excel' });
  }
});

module.exports = router;
