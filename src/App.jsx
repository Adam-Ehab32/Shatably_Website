import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.jsx";
import { LanguageProvider } from "./context/LanguageContext.jsx";
import AppRouter from "./routes/AppRouter.jsx";
import MainLayout from "./components/layout/MainLayout.jsx";

export default function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
          <MainLayout>
            <AppRouter />
          </MainLayout>
        </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}