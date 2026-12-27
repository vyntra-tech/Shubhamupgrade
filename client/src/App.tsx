import { BrowserRouter } from "react-router-dom";
import { AppProviders } from "@/providers/AppProviders";
import { ErrorBoundary } from "@/components/shared/error-boundary";
import { AppRoutes } from "@/routes/AppRoutes";

export function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AppProviders>
          <AppRoutes />
        </AppProviders>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
