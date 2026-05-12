import { Toaster } from 'react-hot-toast';
import MenuPage from './components/menu/MenuPage';

export default function App() {
  return (
    <>
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 2500,
          style: {
            borderRadius: '12px',
            fontFamily: 'Cairo, sans-serif',
            fontSize: '14px',
          },
        }}
      />
      <MenuPage />
    </>
  );
}
