const cron = require('node-cron');
const config = require('./config');
const { getTokens, getUserInfo, getRDVs, getExpenditures } = require('./api');
const { analyzeViolations, buildSummary } = require('./analyzer');
const { sendAlert } = require('./email');

async function runAudit() {
  const startTime = Date.now();
  console.log('\n========================================');
  console.log('Policy Audit Agent - Executando...');
  console.log('========================================');

  // 1) Buscar tokens
  const tokens = await getTokens();
  console.log(`[TOKENS] ${tokens.length} token(s) JWT valido(s)`);

  if (tokens.length === 0) {
    console.log('[FIM] Nenhum token para processar');
    return;
  }

  let totalViolationsFound = 0;

  // 2) Para cada token
  for (const tokenObj of tokens) {
    console.log(`\n[TOKEN] ${tokenObj.user_name || 'N/A'} (company: ${tokenObj.company_id || '?'})`);

    // 2a) Buscar email do usuario
    const user = await getUserInfo(tokenObj.token);
    if (!user?.email) {
      console.log('  [SKIP] Nao foi possivel obter email do usuario');
      continue;
    }
    console.log(`  [USER] ${user.name} <${user.email}>`);

    // 2b) Buscar RDVs
    const rdvs = await getRDVs(tokenObj.token);
    console.log(`  [RDVs] ${rdvs.length} relatorio(s) com despesas`);

    if (rdvs.length === 0) continue;

    // 2c) Para cada RDV, buscar despesas e analisar
    const allViolations = [];
    let totalExpenses = 0;
    const rdvsAnalyzed = new Set();

    for (const rdv of rdvs) {
      rdvsAnalyzed.add(rdv.id);
      const expenditures = await getExpenditures(tokenObj.token, rdv.id);
      totalExpenses += expenditures.length;

      const violations = analyzeViolations(expenditures);
      allViolations.push(...violations);
    }

    console.log(`  [AUDIT] ${totalExpenses} despesas verificadas, ${allViolations.length} violacao(oes)`);

    if (allViolations.length === 0) continue;

    // 2d) Enviar email
    const totalSavings = allViolations.reduce((sum, v) => sum + v.excess, 0);
    const employeeSummary = buildSummary(allViolations);

    try {
      await sendAlert({
        toEmail: user.email,
        userName: user.name,
        violations: allViolations,
        employeeSummary,
        totalSavings,
        rdvsAnalyzed: rdvsAnalyzed.size,
        totalExpenses,
      });
      totalViolationsFound += allViolations.length;
    } catch (err) {
      console.log(`  [ERRO EMAIL] ${err.message}`);
    }
  }

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log(`\n[FIM] ${totalViolationsFound} violacao(oes) reportadas em ${elapsed}s`);
}

// Modo --once: executa uma vez e sai
if (process.argv.includes('--once')) {
  runAudit().then(() => process.exit(0)).catch(err => {
    console.error('[FATAL]', err);
    process.exit(1);
  });
} else {
  // Modo cron: roda a cada 10 minutos
  console.log('Policy Audit Agent iniciado');
  console.log(`Cron: ${config.CRON_SCHEDULE}`);
  console.log('Aguardando proximo ciclo...\n');

  // Executa imediatamente na primeira vez
  runAudit();

  // Agenda execucoes seguintes
  cron.schedule(config.CRON_SCHEDULE, runAudit);
}
