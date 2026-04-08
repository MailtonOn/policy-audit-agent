const config = require('./config');

function makeHeaders(token) {
  return {
    'Authorization': 'Bearer ' + token,
    'Accept': '*/*',
    'origin': 'https://app.onfly.com',
    'User-Agent': config.USER_AGENT,
  };
}

async function safeFetch(url, headers) {
  try {
    const resp = await fetch(url, { headers });
    if (!resp.ok) return null;
    return await resp.json();
  } catch {
    return null;
  }
}

async function getTokens() {
  const data = await safeFetch(config.TOKENS_URL, {
    'Accept': 'application/json',
    'User-Agent': config.USER_AGENT,
  });
  if (!Array.isArray(data)) return [];
  return data.filter(t => t.token && t.token.startsWith('eyJ'));
}

async function getUserInfo(token) {
  const data = await safeFetch(config.ONFLY_API + '/employees/me', makeHeaders(token));
  if (!data?.data) return null;
  return {
    email: data.data.email || '',
    name: data.data.name || data.data.username || '',
  };
}

async function getRDVs(token) {
  const data = await safeFetch(
    config.ONFLY_API + '/expense/rdv?perPage=20&include=owner',
    makeHeaders(token)
  );
  if (!data?.data) return [];
  return data.data.filter(r => r.expendituresId && r.expendituresId.length > 0);
}

async function getExpenditures(token, rdvId) {
  const url = config.ONFLY_API +
    '/expense/expenditure?inRdv=true&rdv=' + rdvId +
    '&originRdv=' + rdvId +
    '&include=costCenter,expenditureType,permissions,rules,user' +
    '&sortBy=createdAt&sortOrder=DESC&page=1&perPage=100';
  const data = await safeFetch(url, makeHeaders(token));
  return data?.data || [];
}

module.exports = { getTokens, getUserInfo, getRDVs, getExpenditures };
