import './pdf-worker'; // must run before any <Document />
import './index.css';
import ReactDOM from 'react-dom/client';
import App from './App';
import { Auth0ProviderWrapper } from './components/Auth0ProviderWrapper';
import { ThemeProvider } from './theme/ThemeProvider';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <ThemeProvider>
    <Auth0ProviderWrapper>
      <App />
    </Auth0ProviderWrapper>
  </ThemeProvider>
);