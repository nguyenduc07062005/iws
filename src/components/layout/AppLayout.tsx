import Sidebar from "./Sidebar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-background-main font-display text-slate-800 h-screen overflow-hidden flex">
      <Sidebar />
      <main
        id="app-scroll"
        className="flex-1 flex flex-col h-full overflow-y-auto bg-background-main relative"
      >
        {children}
      </main>
    </div>
  );
}
