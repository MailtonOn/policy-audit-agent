const nodemailer = require('nodemailer');
const config = require('./config');

const transporter = nodemailer.createTransport({
  host: config.SMTP_HOST,
  port: config.SMTP_PORT,
  secure: false,
  auth: {
    user: config.SMTP_USER,
    pass: config.SMTP_PASS,
  },
});

const fmt = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

function buildHtml({ userName, violations, employeeSummary, totalSavings, rdvsAnalyzed, totalExpenses }) {
  const now = new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });

  let violRows = '';
  for (const v of violations) {
    const sc = v.severity === 'high' ? '#dc2626' : v.severity === 'medium' ? '#f59e0b' : '#6b7280';
    const sl = v.severity === 'high' ? 'ALTA' : v.severity === 'medium' ? 'MEDIA' : 'BAIXA';
    violRows += '<tr>' +
      '<td style="padding:8px;border-bottom:1px solid #e5e7eb;">' + v.protocol + '</td>' +
      '<td style="padding:8px;border-bottom:1px solid #e5e7eb;">' + v.userName + '</td>' +
      '<td style="padding:8px;border-bottom:1px solid #e5e7eb;">' + v.expenditureType + '</td>' +
      '<td style="padding:8px;border-bottom:1px solid #e5e7eb;">' + v.description + '</td>' +
      '<td style="padding:8px;border-bottom:1px solid #e5e7eb;text-align:right;">' + fmt(v.amount) + '</td>' +
      '<td style="padding:8px;border-bottom:1px solid #e5e7eb;text-align:right;">' + fmt(v.limit) + '</td>' +
      '<td style="padding:8px;border-bottom:1px solid #e5e7eb;text-align:right;color:#dc2626;font-weight:bold;">' + fmt(v.excess) + '</td>' +
      '<td style="padding:8px;border-bottom:1px solid #e5e7eb;">' + v.ruleType + '</td>' +
      '<td style="padding:8px;border-bottom:1px solid #e5e7eb;"><span style="background:' + sc + ';color:white;padding:2px 8px;border-radius:4px;font-size:11px;">' + sl + '</span></td>' +
      '<td style="padding:8px;border-bottom:1px solid #e5e7eb;">' + v.date + '</td></tr>';
  }

  let empRows = '';
  for (const emp of employeeSummary) {
    empRows += '<tr>' +
      '<td style="padding:8px;border-bottom:1px solid #e5e7eb;">' + emp.name + '</td>' +
      '<td style="padding:8px;border-bottom:1px solid #e5e7eb;">' + emp.email + '</td>' +
      '<td style="padding:8px;border-bottom:1px solid #e5e7eb;text-align:center;">' + emp.count + '</td>' +
      '<td style="padding:8px;border-bottom:1px solid #e5e7eb;text-align:right;color:#dc2626;font-weight:bold;">' + fmt(emp.total) + '</td></tr>';
  }

  return '<!DOCTYPE html><html><head><meta charset="utf-8"></head>' +
    '<body style="font-family:Segoe UI,Arial,sans-serif;background:#f9fafb;margin:0;padding:20px;">' +
    '<div style="max-width:900px;margin:0 auto;background:white;border-radius:8px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.1);">' +
    '<div style="background:#1e293b;color:white;padding:24px 32px;">' +
    '<h1 style="margin:0;font-size:22px;">Policy Audit Agent - Onfly</h1>' +
    '<p style="margin:8px 0 0;opacity:0.8;font-size:14px;">Relatorio de auditoria para ' + userName + '</p></div>' +
    '<div style="display:flex;padding:24px 32px;gap:16px;background:#f8fafc;border-bottom:1px solid #e2e8f0;">' +
    '<div style="flex:1;text-align:center;"><div style="font-size:28px;font-weight:bold;color:#dc2626;">' + violations.length + '</div><div style="font-size:12px;color:#64748b;text-transform:uppercase;">Violacoes</div></div>' +
    '<div style="flex:1;text-align:center;"><div style="font-size:28px;font-weight:bold;color:#059669;">' + fmt(totalSavings) + '</div><div style="font-size:12px;color:#64748b;text-transform:uppercase;">Total Excedido</div></div>' +
    '<div style="flex:1;text-align:center;"><div style="font-size:28px;font-weight:bold;color:#2563eb;">' + rdvsAnalyzed + '</div><div style="font-size:12px;color:#64748b;text-transform:uppercase;">RDVs Analisados</div></div>' +
    '<div style="flex:1;text-align:center;"><div style="font-size:28px;font-weight:bold;color:#7c3aed;">' + totalExpenses + '</div><div style="font-size:12px;color:#64748b;text-transform:uppercase;">Despesas Verificadas</div></div></div>' +
    '<div style="padding:24px 32px;"><h2 style="font-size:16px;color:#1e293b;margin:0 0 16px;">Resumo por Colaborador (Total a Descontar)</h2>' +
    '<table style="width:100%;border-collapse:collapse;font-size:13px;"><thead><tr style="background:#f1f5f9;">' +
    '<th style="padding:10px 8px;text-align:left;color:#475569;">Colaborador</th>' +
    '<th style="padding:10px 8px;text-align:left;color:#475569;">Email</th>' +
    '<th style="padding:10px 8px;text-align:center;color:#475569;">Violacoes</th>' +
    '<th style="padding:10px 8px;text-align:right;color:#475569;">Total Excedido</th>' +
    '</tr></thead><tbody>' + empRows + '</tbody></table></div>' +
    '<div style="padding:0 32px 24px;"><h2 style="font-size:16px;color:#1e293b;margin:0 0 16px;">Detalhes das Violacoes</h2>' +
    '<div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:12px;"><thead><tr style="background:#f1f5f9;">' +
    '<th style="padding:10px 8px;text-align:left;color:#475569;">Protocolo</th>' +
    '<th style="padding:10px 8px;text-align:left;color:#475569;">Colaborador</th>' +
    '<th style="padding:10px 8px;text-align:left;color:#475569;">Tipo</th>' +
    '<th style="padding:10px 8px;text-align:left;color:#475569;">Descricao</th>' +
    '<th style="padding:10px 8px;text-align:right;color:#475569;">Valor</th>' +
    '<th style="padding:10px 8px;text-align:right;color:#475569;">Limite</th>' +
    '<th style="padding:10px 8px;text-align:right;color:#475569;">Excesso</th>' +
    '<th style="padding:10px 8px;text-align:left;color:#475569;">Regra</th>' +
    '<th style="padding:10px 8px;text-align:left;color:#475569;">Severidade</th>' +
    '<th style="padding:10px 8px;text-align:left;color:#475569;">Data</th>' +
    '</tr></thead><tbody>' + violRows + '</tbody></table></div></div>' +
    '<div style="background:#f8fafc;padding:16px 32px;border-top:1px solid #e2e8f0;">' +
    '<p style="margin:0;font-size:11px;color:#94a3b8;">Gerado em ' + now + ' | Policy Audit Agent v1.0 | Onfly Hackathon 2026</p></div></div></body></html>';
}

async function sendAlert({ toEmail, userName, violations, employeeSummary, totalSavings, rdvsAnalyzed, totalExpenses }) {
  const html = buildHtml({ userName, violations, employeeSummary, totalSavings, rdvsAnalyzed, totalExpenses });

  await transporter.sendMail({
    from: config.EMAIL_FROM,
    to: toEmail,
    subject: `\uD83D\uDEA8 ${violations.length} violacao(oes) de politica detectada(s) | Economia potencial: ${fmt(totalSavings)}`,
    html,
  });

  console.log(`  [EMAIL] Enviado para ${toEmail} (${violations.length} violacoes, ${fmt(totalSavings)})`);
}

module.exports = { sendAlert };
