const Home = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center">
      <h1 className="text-5xl font-extrabold mb-6 tracking-tight">
        Master Your <span className="text-accent">Coding Skills</span>
      </h1>
      <p className="text-xl text-muted max-w-2xl mb-10">
        The ultimate platform for competitive programming. Solve challenges, compete with others, and improve your algorithms.
      </p>
      <div className="flex gap-4">
        <button className="px-8 py-3 bg-accent text-white rounded-lg font-semibold hover:bg-accent/90 transition-all transform hover:scale-105">
          Get Started
        </button>
        <button className="px-8 py-3 border border-border rounded-lg font-semibold hover:bg-card transition-all">
          Explore Problems
        </button>
      </div>
    </div>
  );
};

export default Home;
