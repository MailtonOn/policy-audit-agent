function analyzeViolations(expenditures) {
  const violations = [];

  for (const exp of expenditures) {
    const rules = exp.rules?.data || [];

    for (const rule of rules) {
      if (rule.valid === false && rule.errors?.length > 0) {
        for (const error of rule.errors) {
          const amount = (exp.amount || 0) / 100;
          const limit = parseInt(error.limit || '0') / 100;
          const excess = Math.max(0, amount - limit);

          let severity = 'low';
          if (excess > limit * 2) severity = 'high';
          else if (excess > limit) severity = 'medium';

          violations.push({
            protocol: exp.protocol || '',
            description: (exp.description || '').substring(0, 80),
            date: exp.date || '',
            amount,
            limit,
            excess,
            ruleType: error.type || 'unknown',
            severity,
            userName: exp.user?.data?.name || exp.user?.data?.email || 'N/A',
            userEmail: exp.user?.data?.email || '',
            expenditureType: exp.expenditureType?.data?.name || 'N/A',
            rdvId: exp.rdvId,
          });
        }
      }
    }
  }

  return violations;
}

function buildSummary(violations) {
  const byEmployee = {};
  for (const v of violations) {
    const key = v.userEmail || v.userName;
    if (!byEmployee[key]) {
      byEmployee[key] = { name: v.userName, email: v.userEmail, count: 0, total: 0 };
    }
    byEmployee[key].count++;
    byEmployee[key].total += v.excess;
  }
  return Object.values(byEmployee).sort((a, b) => b.total - a.total);
}

module.exports = { analyzeViolations, buildSummary };
