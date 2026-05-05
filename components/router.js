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

  const params = new URLSearchParams(window.location.search);
  const hasLaunchRepo = params.has('repo') || params.get('run') === '1';

  // Show the analyzer directly for deep links from the 3D landing page.
  const [showLanding, setShowLanding] = useState(!hasLaunchRepo);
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

// Export to window for use in index.html
window.AppRouter = AppRouter;
