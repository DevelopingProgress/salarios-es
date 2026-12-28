// Copia de los recuentos de votos en data/votos.json. La web la usa cuando la API pública de GitHub
// no responde (60 peticiones por hora y por IP). La actualiza .github/workflows/votos.yml.
const BOT = 'github-actions[bot]';
const PATH = 'data/votos.json';

/** Issues de votación -> { id de oferta: { url, up, down } }, como loadVotes() en la web. */
export function contar(issues) {
  const out = {};
  for (const is of issues) {
    const m = String(is.body || '').match(/<!-- job:(\d{6,20}) -->/);
    if (!m || !is.user || is.user.login !== BOT || out[m[1]]) continue;
    const re = is.reactions || {};
    out[m[1]] = { url: is.html_url, up: Number(re['+1']) || 0, down: Number(re['-1']) || 0 };
  }
  return out;
}

// Una oferta por línea y en orden fijo: los commits solo muestran lo que cambia.
export function serializar(votos) {
  const lines = Object.keys(votos).sort().map((id) => JSON.stringify(id) + ': ' + JSON.stringify(votos[id]));
  return '{\n' + lines.join(',\n') + '\n}\n';
}

export async function guardar({ github, context, core }) {
  const { owner, repo } = context.repo;
  const branch = context.payload.repository.default_branch;
  const issues = await github.paginate(github.rest.issues.listForRepo,
    { owner, repo, labels: 'votos', state: 'all', per_page: 100 });
  const content = serializar(contar(issues));
  let sha;
  try {
    const { data } = await github.rest.repos.getContent({ owner, repo, path: PATH, ref: branch });
    if (Buffer.from(data.content, 'base64').toString('utf8') === content) { core.info('Sin cambios en los votos.'); return; }
    sha = data.sha;
  } catch (e) { if (e.status !== 404) throw e; }
  try {
    await github.rest.repos.createOrUpdateFileContents({ owner, repo, branch, path: PATH, sha,
      message: 'Update vote counts', content: Buffer.from(content).toString('base64') });
  } catch (e) {
    if (e.status !== 409) throw e; // 409 = otro commit a la vez: se guarda en la próxima ejecución
    core.warning('La rama ha cambiado mientras se guardaban los votos.');
  }
}
