/**
 * LandingPage Component
 * Modular landing page for Codecurrent
 * 
 * Usage:
 *   <LandingPageComponent
 *     onStartAnalysis={(repo, token, authMethod) => {...}}
 *     Icon={IconComponent}
 *     steps={stepsArray}
 *     features={featuresArray}
 *     sampleReports={samplesArray}
 *     useCases={useCasesArray}
 *   />
 */

function LandingPageComponent(props) {
  const {
    onStartAnalysis,
    Icon,
    steps,
    features,
    sampleReports,
    useCases,
  } = props;

  const React = window.React;
  const { useState } = React;

  const [repoUrl, setRepoUrl] = useState('');
  const [authMethod, setAuthMethod] = useState('none');
  const [token, setToken] = useState('');
  const [privateKey, setPrivateKey] = useState('');
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [loading, setLoading] = useState(false);

  function analyze() {
    if (!repoUrl || loading) return;
    setLoading(true);
    if (onStartAnalysis) {
      onStartAnalysis(repoUrl, token, authMethod, privateKey);
    }
  }

  function setSampleRepo() {
    setRepoUrl('vercel/next.js');
  }

  function changeAuthMethod(method) {
    setAuthMethod(method);
    if (method === 'none') {
      setToken('');
      setPrivateKey('');
    }
  }

  return React.createElement(
    React.Fragment,
    null,
    // Navigation
    React.createElement(
      'nav',
      { className: 'landing-nav', 'aria-label': 'Primary navigation' },
      React.createElement(
        'div',
        { className: 'landing-container landing-nav-inner' },
        // Brand
        React.createElement(
          'a',
          { className: 'landing-brand', href: '#top' },
          React.createElement('span', { className: 'landing-logo' }, React.createElement(Icon, { name: 'logo', size: 'm' })),
          React.createElement(
            'span',
            { className: 'landing-brand-copy' },
            React.createElement('span', { className: 'landing-brand-name' }, 'CODECURRENT'),
            React.createElement('span', { className: 'landing-brand-sub' }, 'ARCH INTEL')
          )
        ),
        // Links
        React.createElement(
          'div',
          { className: 'landing-links' },
          React.createElement('a', { href: '#product' }, 'Product'),
          React.createElement('a', { href: '#how' }, 'How it works'),
          React.createElement('a', { href: '#demo' }, 'Demo'),
          React.createElement(
            'a',
            { href: 'https://github.com/ayushap18/Codecurrent', target: '_blank', rel: 'noreferrer' },
            'GitHub'
          )
        ),
        // CTA Button
        React.createElement(
          'button',
          {
            className: 'landing-cta',
            onClick: function () {
              var el = document.querySelector('.landing-input');
              if (el) el.focus();
            },
            type: 'button',
          },
          'Analyze Repo'
        )
      )
    ),

    // Hero Section
    React.createElement(
      'main',
      { id: 'top' },
      React.createElement(
        'section',
        { className: 'landing-hero' },
        React.createElement(
          'div',
          { className: 'landing-container landing-hero-grid' },
          React.createElement(
            'div',
            { className: 'landing-hero-copy' },
            React.createElement('div', { className: 'landing-label' }, 'Open Source Architecture Intelligence'),
            React.createElement(
              'h1',
              { className: 'landing-title' },
              'Understand any ',
              React.createElement('span', { className: 'gradient-text' }, 'open-source repo'),
              ' in minutes'
            ),
            React.createElement(
              'p',
              { className: 'landing-copy' },
              'Codecurrent maps architecture, dependencies, ownership, and risk signals across GitHub repositories so developers can explore large codebases faster.'
            ),
            // Analyzer Input
            React.createElement(
              'div',
              { className: 'repo-analyzer' },
              React.createElement(
                'div',
                { className: 'repo-analyzer-row' },
                React.createElement('input', {
                  className: 'landing-input',
                  'aria-label': 'GitHub repository URL',
                  placeholder: 'https://github.com/vercel/next.js',
                  value: repoUrl,
                  onChange: function (e) {
                    setRepoUrl(e.target.value);
                  },
                  onKeyDown: function (e) {
                    if (e.key === 'Enter' && !loading) analyze();
                  },
                }),
                React.createElement(
                  'button',
                  {
                    className: 'landing-btn primary',
                    onClick: analyze,
                    disabled: loading || !repoUrl,
                    type: 'button',
                  },
                  React.createElement(Icon, { name: loading ? 'activity' : 'search', size: 'm' }),
                  'Analyze GitHub Repo'
                ),
                React.createElement(
                  'button',
                  {
                    className: 'landing-btn',
                    onClick: setSampleRepo,
                    type: 'button',
                  },
                  React.createElement(Icon, { name: 'eye', size: 'm' }),
                  'View Demo Report'
                )
              ),
              // Auth Options
              React.createElement(
                'div',
                { className: 'landing-auth-row' },
                React.createElement(
                  'select',
                  {
                    className: 'auth-select',
                    'aria-label': 'Authentication Method',
                    value: authMethod,
                    onChange: function (e) {
                      changeAuthMethod(e.target.value);
                    },
                  },
                  React.createElement('option', { value: 'none' }, 'No Auth / continue public'),
                  React.createElement('option', { value: 'pat' }, 'Token (PAT)'),
                  React.createElement('option', { value: 'github_app' }, 'GitHub App')
                ),
                authMethod === 'pat' &&
                  React.createElement('input', {
                    className: 'landing-input',
                    type: 'password',
                    'aria-label': 'GitHub Token',
                    placeholder: 'Paste a new GitHub token',
                    value: token,
                    onChange: function (e) {
                      setToken(e.target.value);
                    },
                    onKeyDown: function (e) {
                      if (e.key === 'Enter' && !loading) analyze();
                    },
                  }),
                authMethod === 'github_app' &&
                  React.createElement(
                    'button',
                    {
                      className: 'landing-btn',
                      onClick: function () {
                        setShowKeyModal(true);
                      },
                      type: 'button',
                    },
                    React.createElement(Icon, { name: privateKey ? 'key' : 'shield', size: 'm' }),
                    privateKey ? 'Private key set' : 'Set GitHub App key'
                  )
              ),
              // Proof section
              React.createElement(
                'div',
                { className: 'landing-proof-row' },
                React.createElement('span', { className: 'landing-proof' }, 'Runs in your browser'),
                React.createElement('span', { className: 'landing-proof' }, 'Public GitHub repos'),
                React.createElement('span', { className: 'landing-proof' }, 'Demo data shown below')
              )
            )
          )
        )
      ),

      // Steps Section
      steps &&
        React.createElement(
          'section',
          { className: 'section', id: 'how' },
          React.createElement(
            'div',
            { className: 'landing-container' },
            React.createElement(
              'div',
              { className: 'section-head' },
              React.createElement('h2', { className: 'section-title' }, 'How it works'),
              React.createElement(
                'p',
                { className: 'section-copy' },
                'A focused workflow for turning a public repository into something you can navigate, review, and explain.'
              )
            ),
            React.createElement(
              'div',
              { className: 'card-grid' },
              steps.map(function (step, i) {
                return React.createElement(
                  'div',
                  { key: step[1], className: 'landing-card' },
                  React.createElement(
                    'div',
                    { className: 'card-icon' },
                    React.createElement(Icon, { name: step[0], size: 'm' })
                  ),
                  React.createElement(
                    'div',
                    { className: 'landing-card-title' },
                    i + 1 + '. ' + step[1]
                  ),
                  React.createElement('div', { className: 'landing-card-desc' }, step[2])
                );
              })
            )
          )
        ),

      // Features Section
      features &&
        React.createElement(
          'section',
          { className: 'section', id: 'product' },
          React.createElement(
            'div',
            { className: 'landing-container' },
            React.createElement(
              'div',
              { className: 'section-head' },
              React.createElement('h2', { className: 'section-title' }, 'Everything needed to inspect an unfamiliar codebase'),
              React.createElement(
                'p',
                { className: 'section-copy' },
                'The interface combines architecture maps, risk review, ownership context, and concise repo summaries in one report surface.'
              )
            ),
            React.createElement(
              'div',
              { className: 'card-grid' },
              features.map(function (feature) {
                return React.createElement(
                  'div',
                  { key: feature[1], className: 'landing-card' },
                  React.createElement(
                    'div',
                    { className: 'card-icon' },
                    React.createElement(Icon, { name: feature[0], size: 'm' })
                  ),
                  React.createElement('div', { className: 'landing-card-title' }, feature[1]),
                  React.createElement('div', { className: 'landing-card-desc' }, feature[2])
                );
              })
            )
          )
        ),

      // Footer
      React.createElement(
        'footer',
        { className: 'footer' },
        React.createElement(
          'div',
          { className: 'landing-container' },
          React.createElement(
            'div',
            { className: 'footer-grid' },
            React.createElement(
              'div',
              null,
              React.createElement('div', { className: 'footer-brand' }, 'CODECURRENT'),
              React.createElement(
                'p',
                { className: 'footer-copy' },
                'Open Source Architecture Intelligence for developers navigating large repositories.'
              )
            ),
            React.createElement(
              'div',
              null,
              React.createElement('div', { className: 'footer-col-title' }, 'Product'),
              ['Features', 'Demo', 'GitHub Analyzer', 'Roadmap'].map(function (x) {
                return React.createElement('a', { key: x, href: '#product' }, x);
              })
            ),
            React.createElement(
              'div',
              null,
              React.createElement('div', { className: 'footer-col-title' }, 'Resources'),
              ['Docs', 'Examples', 'Changelog', 'API'].map(function (x) {
                return React.createElement('a', { key: x, href: '#how' }, x);
              })
            ),
            React.createElement(
              'div',
              null,
              React.createElement('div', { className: 'footer-col-title' }, 'Project'),
              ['GitHub', 'License', 'Contact'].map(function (x) {
                return React.createElement(
                  'a',
                  {
                    key: x,
                    href: x === 'GitHub' ? 'https://github.com/ayushap18/Codecurrent' : '#top',
                    target: x === 'GitHub' ? '_blank' : null,
                    rel: x === 'GitHub' ? 'noreferrer' : null,
                  },
                  x
                );
              })
            )
          )
        )
      )
    )
  );
}

// Export for use in index.html
if (typeof module !== 'undefined' && module.exports) {
  module.exports = LandingPageComponent;
}
