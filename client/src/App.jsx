import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import useRenewLogin from './utils/useRenewLogin';


function App() {
  useRenewLogin();
  const { pathname, key } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname, key]);

  return (
    <>
      <Outlet />
    </>
  );
}

export default App;
