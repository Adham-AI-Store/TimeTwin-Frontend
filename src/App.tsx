import "./App.css";
import "./index.css";

function App() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <header className="p-6 flex justify-between items-center">
        <h1 className="text-2xl font-bold">TimeTwin AI</h1>

        <nav className="flex gap-6 text-sm">
          <span>Home</span>
          <span>Dashboard</span>
          <span>AI Simulation</span>
          <span>AI Assistant</span>
          <span>Pricing</span>
          <span>FAQ</span>
          <span>Contact</span>
        </nav>

        <button className="btn-primary">
          Start free
        </button>
      </header>

      <main className="px-8 py-20">

        <section className="text-center max-w-4xl mx-auto">
          <h2 className="text-5xl font-bold mb-6">
            Your AI twin for compounding time, focus, and outcomes.
          </h2>

          <p className="text-slate-300 text-lg">
            TimeTwin AI learns your energy, habits, meetings, goals,
            and study patterns to simulate better schedules and
            automate high-leverage productivity decisions.
          </p>

          <div className="mt-8 flex justify-center gap-4">
            <button className="btn-primary">
              Launch dashboard
            </button>

            <button className="px-5 py-3 rounded-full border border-white/20">
              Watch AI simulation
            </button>
          </div>
        </section>


        <section className="grid md:grid-cols-3 gap-6 mt-20">

          <div className="glass-card">
            <h3 className="text-3xl font-bold">42.8h</h3>
            <p>Focus hours protected</p>
          </div>

          <div className="glass-card">
            <h3 className="text-3xl font-bold">87%</h3>
            <p>Goals completed</p>
          </div>

          <div className="glass-card">
            <h3 className="text-3xl font-bold">31%</h3>
            <p>Meeting load reduced</p>
          </div>

        </section>


        <section className="mt-20">

          <h2 className="text-3xl font-bold mb-8 text-center">
            Everything your future self needs to win the week
          </h2>

          <div className="grid md:grid-cols-4 gap-5">

            {[
              "Twin simulations",
              "Goal & study tracking",
              "Calendar intelligence",
              "Executive analytics",
            ].map((item) => (
              <div className="glass-card" key={item}>
                <h3 className="font-bold">{item}</h3>
                <p className="text-sm mt-3 text-slate-300">
                  Enterprise-grade workflows and AI-powered decisions.
                </p>
              </div>
            ))}

          </div>

        </section>


        <section className="mt-20 glass-card text-center">

          <h2 className="text-3xl font-bold">
            Build a week your future self would choose.
          </h2>

          <p className="mt-4 text-slate-300">
            Bring AI planning, analytics, chat, reports,
            and behavior design into one premium productivity platform.
          </p>

          <button className="btn-primary mt-6">
            Open TimeTwin
          </button>

        </section>


      </main>
    </div>
  );
}

export default App;