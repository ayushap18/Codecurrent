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
  const { mainAppComponent: MainApp } = props;
  const React = window.React;
  const { useState } = React;

  const params = new URLSearchParams(window.location.search);
  const hasLaunchRepo = params.has('repo');

  if (!hasLaunchRepo) {
    window.location.replace('./index.html');
    return null;
  }

  const [startingRepo, setStartingRepo] = useState(null);
  const [startingToken, setStartingToken] = useState(null);
  const [startingAuthMethod, setStartingAuthMethod] = useState('none');

  function handleStartAnalysis(repo, token, authMethod, privateKey) {
    setStartingRepo(repo);
    setStartingToken(token);
    setStartingAuthMethod(authMethod);
  }

  function handleBackToLanding() {
    window.location.assign('./index.html');
    setStartingRepo(null);
    setStartingToken(null);
    setStartingAuthMethod('none');
  }

  return React.createElement(MainApp, {
    initialRepo: startingRepo,
    initialToken: startingToken,
    initialAuthMethod: startingAuthMethod,
    onBackToLanding: handleBackToLanding,
  });
}

// Export to window for use in index.html
window.AppRouter = AppRouter;
