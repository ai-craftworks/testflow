const express = require('express');
const router = express.Router({ mergeParams: true });
const { getDb } = require('../utils/db');

function ctx(db, pSlug, rSlug) {
  const project = db.prepare('SELECT * FROM projects WHERE slug = ?').get(pSlug);
  if (!project) return null;
  const repo = db.prepare('SELECT * FROM repositories WHERE project_id = ? AND slug = ?').get(project.id, rSlug);
  if (!repo) return null;
  return { project, repo };
}

// Create test case
router.post('/', (req, res) => {
  const db = getDb();
  const c = ctx(db, req.params.projectSlug, req.params.repoSlug);
  if (!c) {
    db.close();
    if (req.accepts('json') && !req.accepts('html')) return res.status(404).json({ error: 'Not found' });
    return res.redirect('/');
  }

  const issueId = req.body.issue_id ? Number(req.body.issue_id) : null;
  const linkedIssue = issueId
    ? db.prepare('SELECT * FROM issues WHERE id = ? AND project_id = ? AND repository_id = ?').get(issueId, c.project.id, c.repo.id)
    : null;
  const backUrl = linkedIssue
    ? `/projects/${req.params.projectSlug}/issues/${linkedIssue.id}`
    : `/projects/${req.params.projectSlug}/repos/${req.params.repoSlug}`;

  const { title, description, url, priority, type, status, preconditions, steps, expected_result, tags, group_id } = req.body;
  if (!title || !String(title).trim()) {
    db.close();
    const wantsJson = req.xhr || req.get('X-Requested-With') === 'XMLHttpRequest' || (req.accepts('json') && !req.accepts('html'));
    if (wantsJson) return res.status(400).json({ error: 'Title is required' });
    return res.redirect(backUrl);
  }

  const inserted = db.prepare(`
    INSERT INTO test_cases (repository_id, group_id, title, description, url, priority, type, status, preconditions, steps, expected_result, tags)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?) RETURNING id
  `).get(c.repo.id, group_id || null, String(title).trim(), description || null, url || null,
    priority || 'medium', type || 'functional', status || 'active',
    preconditions || null, steps || null, expected_result || null, tags || null);

  db.prepare('UPDATE repositories SET updated_at=CURRENT_TIMESTAMP WHERE id=?').run(c.repo.id);
  if (linkedIssue) {
    db.prepare('INSERT OR IGNORE INTO test_case_issues (issue_id, test_case_id) VALUES (?,?)').run(linkedIssue.id, inserted.id);
  }
  const created = db.prepare(`
    SELECT tc.*, tg.name as group_name
    FROM test_cases tc LEFT JOIN test_groups tg ON tg.id = tc.group_id
    WHERE tc.id = ?
  `).get(inserted.id);
  db.close();

  const wantsJson = req.xhr || req.get('X-Requested-With') === 'XMLHttpRequest' || (req.accepts('json') && !req.accepts('html'));
  if (wantsJson) return res.json({ ok: true, case: created });
  res.redirect(backUrl);
});

// Export test cases (all grouped, or selected ids) as a print/PDF view
router.get('/export/pdf', (req, res) => {
  const db = getDb();
  const c = ctx(db, req.params.projectSlug, req.params.repoSlug);
  if (!c) { db.close(); return res.status(404).render('404', { title: 'Not Found' }); }

  const scope = req.query.scope === 'selected' ? 'selected' : 'all';
  let ids = [];
  if (scope === 'selected') {
    let raw = req.query.ids;
    if (raw === undefined) raw = [];
    if (!Array.isArray(raw)) raw = [raw];
    ids = [...new Set(raw
      .flatMap(v => String(v).split(','))
      .map(v => Number(v))
      .filter(n => Number.isInteger(n) && n > 0))];
    if (!ids.length) {
      db.close();
      return res.redirect(`/projects/${req.params.projectSlug}/repos/${req.params.repoSlug}`);
    }
  }

  const groups = db.prepare('SELECT * FROM test_groups WHERE repository_id = ? ORDER BY name').all(c.repo.id);
  const baseQuery = `
    SELECT tc.*, tg.name as group_name
    FROM test_cases tc
    LEFT JOIN test_groups tg ON tg.id = tc.group_id
    WHERE tc.repository_id = ?
  `;
  let testCases;
  if (scope === 'selected') {
    const placeholders = ids.map(() => '?').join(',');
    testCases = db.prepare(`${baseQuery} AND tc.id IN (${placeholders}) ORDER BY tc.priority, tc.title`)
      .all(c.repo.id, ...ids);
  } else {
    testCases = db.prepare(`${baseQuery} ORDER BY tc.priority, tc.title`).all(c.repo.id);
  }

  if (scope === 'selected' && !testCases.length) {
    db.close();
    return res.redirect(`/projects/${req.params.projectSlug}/repos/${req.params.repoSlug}`);
  }

  // Parse newline-separated steps and comma-separated tags before grouping.
  testCases.forEach(tc => {
    tc.stepsList = tc.steps
      ? String(tc.steps).split(/\r?\n/).map(line => line.replace(/^\s*\d+[.)]\s*/, '').trim()).filter(Boolean)
      : [];
    tc.tagsList = tc.tags
      ? String(tc.tags).split(',').map(tag => tag.trim()).filter(Boolean)
      : [];
  });

  const grouped = groups.map(g => ({
    name: g.name,
    description: g.description,
    cases: testCases.filter(tc => String(tc.group_id) === String(g.id)),
  })).filter(g => g.cases.length > 0);
  const ungrouped = testCases.filter(tc => !tc.group_id);
  const sections = grouped.slice();
  if (ungrouped.length) sections.push({ name: 'Ungrouped', description: null, cases: ungrouped });

  db.close();
  res.render('testcases/pdf', {
    project: c.project,
    repo: c.repo,
    sections,
    total: testCases.length,
    groupCount: grouped.length,
    selectionMode: scope,
    generatedAt: new Date().toISOString(),
    title: `${c.repo.name} — Test Cases`,
    layout: false,
  });
});

// Show test case
router.get('/:caseId', (req, res) => {
  const db = getDb();
  const c = ctx(db, req.params.projectSlug, req.params.repoSlug);
  if (!c) { db.close(); return res.status(404).render('404', { title: 'Not Found' }); }

  const testCase = db.prepare(`
    SELECT tc.*, tg.name as group_name
    FROM test_cases tc LEFT JOIN test_groups tg ON tg.id = tc.group_id
    WHERE tc.id = ? AND tc.repository_id = ?
  `).get(req.params.caseId, c.repo.id);
  if (!testCase) { db.close(); return res.status(404).render('404', { title: 'Not Found' }); }

  const groups = db.prepare('SELECT * FROM test_groups WHERE repository_id = ? ORDER BY name').all(c.repo.id);

  // Plans this case belongs to
  const plans = db.prepare(`
    SELECT tp.* FROM test_plans tp
    JOIN test_plan_cases tpc ON tpc.test_plan_id = tp.id
    WHERE tpc.test_case_id = ?
  `).all(testCase.id);

  // Recent results for this case
  const results = db.prepare(`
    SELECT trr.*, tr.name as run_name, tr.id as run_id
    FROM test_run_results trr
    JOIN test_runs tr ON tr.id = trr.test_run_id
    WHERE trr.test_case_id = ?
    ORDER BY trr.updated_at DESC LIMIT 10
  `).all(testCase.id);

  db.close();
  res.render('testcases/show', { project: c.project, repo: c.repo, testCase, groups, plans, results, title: testCase.title });
});

// Edit test case (form page)
router.get('/:caseId/edit', (req, res) => {
  const db = getDb();
  const c = ctx(db, req.params.projectSlug, req.params.repoSlug);
  if (!c) { db.close(); return res.redirect('/'); }

  const testCase = db.prepare('SELECT * FROM test_cases WHERE id = ? AND repository_id = ?').get(req.params.caseId, c.repo.id);
  if (!testCase) { db.close(); return res.redirect(`/projects/${req.params.projectSlug}/repos/${req.params.repoSlug}`); }

  const groups = db.prepare('SELECT * FROM test_groups WHERE repository_id = ? ORDER BY name').all(c.repo.id);
  db.close();
  res.render('testcases/edit', { project: c.project, repo: c.repo, testCase, groups, title: `Edit - ${testCase.title}` });
});

// Update test case
router.post('/:caseId/edit', (req, res) => {
  const db = getDb();
  const c = ctx(db, req.params.projectSlug, req.params.repoSlug);
  if (!c) { db.close(); return res.redirect('/'); }

  const { title, description, url, priority, type, status, preconditions, steps, expected_result, tags, group_id } = req.body;
  db.prepare(`
    UPDATE test_cases SET title=?, description=?, url=?, priority=?, type=?, status=?,
    preconditions=?, steps=?, expected_result=?, tags=?, group_id=?, updated_at=CURRENT_TIMESTAMP
    WHERE id=? AND repository_id=?
  `).run(title, description || null, url || null, priority || 'medium', type || 'functional',
    status || 'active', preconditions || null, steps || null, expected_result || null,
    tags || null, group_id || null, req.params.caseId, c.repo.id);

  db.close();
  res.redirect(`/projects/${req.params.projectSlug}/repos/${req.params.repoSlug}/cases/${req.params.caseId}`);
});

// Delete test case
router.post('/:caseId/delete', (req, res) => {
  const db = getDb();
  const c = ctx(db, req.params.projectSlug, req.params.repoSlug);
  if (c) db.prepare('DELETE FROM test_cases WHERE id=? AND repository_id=?').run(req.params.caseId, c.repo.id);
  db.close();
  res.redirect(`/projects/${req.params.projectSlug}/repos/${req.params.repoSlug}`);
});

module.exports = router;
