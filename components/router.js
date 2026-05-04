/**
 * AppRouter Component
 * Handles navigation between Landing Page and Main App
 * 
 * Usage:
 *   <AppRouter
 *     landingComponent={LandingPageComponent}
 *     mainAppComponent={AppComponent}
 *   />
 */

function AppRouter(props) {
  const { landingComponent: LandingPage, mainAppComponent: MainApp } = props;
  const React = window.React;
  const { useState } = React;

  // Show landing by default, or main app if there's data/repo info
  const [showLanding, setShowLanding] = useState(true);
  const [startingRepo, setStartingRepo] = useState(null);
  const [startingToken, setStartingToken] = useState(null);
  const [startingAuthMethod, setStartingAuthMethod] = useState('none');

  function handleStartAnalysis(repo, token, authMethod, privateKey) {
    // Store starting values and switch to app
    setStartingRepo(repo);
    setStartingToken(token);
    setStartingAuthMethod(authMethod);
    setShowLanding(false);

    // Note: The main app will receive these via props and trigger analysis
  }

  function handleBackToLanding() {
    // Reset to landing page
    setShowLanding(true);
    setStartingRepo(null);
    setStartingToken(null);
    setStartingAuthMethod('none');
  }

  // If showing landing page, render it
  if (showLanding) {
    return React.createElement(LandingPage, {
      onStartAnalysis: handleStartAnalysis,
    });
  }

  // Otherwise render main app with starting values
  return React.createElement(MainApp, {
    initialRepo: startingRepo,
    initialToken: startingToken,
    initialAuthMethod: startingAuthMethod,
    onBackToLanding: handleBackToLanding,
  });
}

// Export for use in index.html
if (typeof module !== 'undefined' && module.exports) {
  module.exports = AppRouter;
}
