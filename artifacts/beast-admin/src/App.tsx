import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Admin } from "@/pages/admin/index";
import { Soporte } from "@/pages/soporte/index";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

const isSoporte = window.location.pathname.includes("/soporte");

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        {isSoporte ? <Soporte /> : <Admin />}
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
