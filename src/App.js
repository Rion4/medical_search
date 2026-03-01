import { BrowserRouter, Routes, Route } from "react-router-dom";
import HomePage from "./pages/HomePage";
import ConditionPage from "./pages/ConditionPage";
import { Toaster } from "sonner";

function App() {
  return (
    <div className="App">
      <Toaster richColors position="top-center" />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/condition/:conditionName" element={<ConditionPage />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
