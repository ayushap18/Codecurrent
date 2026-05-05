// Extract the Codecurrent analyzer block from app.html and run it in a Node vm
// context. Mirrors what tests/Codecurrent-golden.test.mjs does — the analyzer is
// the single source of truth, lives in one file, never drifts.

'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const START_MARKER = '// ===== CODECURRENT_ANALYZER_START =====';
const END_MARKER = '// ===== CODECURRENT_ANALYZER_END =====';
const METRICS_START = '// ===== CODECURRENT_METRICS_START =====';
const METRICS_END = '// ===== CODECURRENT_METRICS_END =====';

function sliceBlock(html, startMarker, endMarker, label) {
  const start = html.indexOf(startMarker);
  const end = html.indexOf(endMarker, start);
  if (start < 0 || end < 0) {
    throw new Error(
      'Could not locate ' + label + ' block. Expected ' + startMarker + ' / ' + endMarker + '.'
    );
  }
  return html.slice(start, end);
}

function loadAnalyzer(htmlPath) {
  const html = fs.readFileSync(htmlPath, 'utf8');
  const analyzerSource = sliceBlock(html, START_MARKER, END_MARKER, 'analyzer');
  const metricsSource = sliceBlock(html, METRICS_START, METRICS_END, 'metrics');

  const context = {
    console,
    TreeSitter: undefined,
    Babel: undefined,
    acorn: undefined,
    getSecurityScanContent(file) {
      return file && file.content ? file.content : '';
    },
    isSanitizedPreviewRenderer() {
      return false;
    },
  };
  vm.createContext(context);
  const exposeExports =
    '\nthis.Parser = Parser;' +
    '\nthis.buildAnalysisData = buildAnalysisData;' +
    '\nthis.calcBlast = calcBlast;' +
    '\nthis.calcHealth = calcHealth;';
  vm.runInContext(analyzerSource + '\n' + metricsSource + exposeExports, context, {
    filename: 'Codecurrent-analyzer.js',
  });

  return {
    Parser: context.Parser,
    buildAnalysisData: context.buildAnalysisData,
    calcBlast: context.calcBlast,
    calcHealth: context.calcHealth,
  };
}

function locateAnalyzerHtml(actionDir, repoRoot) {
  // 1) Adjacent to the Action (same repo as Codecurrent itself):
  const adjacent = path.join(actionDir, '..', 'app.html');
  if (fs.existsSync(adjacent)) return adjacent;
  // 2) Repo root (when the Action is run from inside Codecurrent's checkout):
  const local = path.join(repoRoot, 'app.html');
  if (fs.existsSync(local)) return local;
  throw new Error(
    'Could not find app.html. Tried ' + adjacent + ' and ' + local + '.'
  );
}

module.exports = {
  loadAnalyzer,
  locateAnalyzerHtml,
  locateIndexHtml: locateAnalyzerHtml,
  START_MARKER,
  END_MARKER,
};
