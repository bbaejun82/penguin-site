import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import AdminGate from "./pages/AdminGate";
import Home from "./pages/Home";
import Location from "./pages/Location";
import Rental from "./pages/Rental";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/admin" component={AdminGate} />
      <Route path="/admin/site" component={AdminGate} />
      <Route path="/admin/rental" component={AdminGate} />
      <Route path="/admin/location" component={AdminGate} />
      <Route path="/admin/classes" component={AdminGate} />
      <Route path="/rental" component={Rental} />
      <Route path="/location" component={Location} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return <ErrorBoundary><ThemeProvider defaultTheme="light"><TooltipProvider><Toaster /><Router /></TooltipProvider></ThemeProvider></ErrorBoundary>;
}

export default App;
