
import { Zap, Clock, MapPin, PlusCircle } from "lucide-react";

function Unplanned() {
  return (
    <section className="max-w-7xl mx-auto px-6 lg:px-8 py-20">
      <div className="text-violet-400 flex items-center gap-3 mb-5">
        <Zap size={25} />
        THE UNPLANNED
      </div>

      <h1 className="text-4xl md:text-6xl font-bold">
        Make room for the <span className="text-violet-500">unexpected.</span>
      </h1>

      <p className="text-gray-400 text-lg mt-6 max-w-2xl">
        Coffee plans, weekend adventures, spontaneous drives or simply
        finding someone to explore the city with.
      </p>

      <div className="mt-10">
        <button className="primary-button px-7 py-4 rounded-xl flex items-center gap-3 font-semibold">
          <PlusCircle size={20} />
          Create an Activity
        </button>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mt-16">
        <div className="glass-card p-7 rounded-2xl">
          <Clock className="text-violet-400 mb-5" size={30} />
          <h3 className="font-semibold text-xl">Spontaneous plans</h3>
          <p className="text-gray-400 mt-3">Discover activities happening soon.</p>
        </div>

        <div className="glass-card p-7 rounded-2xl">
          <MapPin className="text-violet-400 mb-5" size={30} />
          <h3 className="font-semibold text-xl">Nearby experiences</h3>
          <p className="text-gray-400 mt-3">Explore activities by approximate area.</p>
        </div>

        <div className="glass-card p-7 rounded-2xl">
          <Zap className="text-violet-400 mb-5" size={30} />
          <h3 className="font-semibold text-xl">I'm Free</h3>
          <p className="text-gray-400 mt-3">Optionally let others know you're open to plans.</p>
        </div>
      </div>
    </section>
  );
}

export default Unplanned;
