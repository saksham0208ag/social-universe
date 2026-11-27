
import { Compass, Search, Users, MapPin } from "lucide-react";

function Explore() {
  return (
    <section className="max-w-7xl mx-auto px-6 lg:px-8 py-20">
      <div className="flex items-center gap-3 text-violet-400 mb-5">
        <Compass size={25} />
        EXPLORE
      </div>

      <h1 className="text-4xl md:text-5xl font-bold">
        Discover your next experience.
      </h1>

      <p className="text-gray-400 mt-5 max-w-2xl">
        Find interesting people, discover activities and explore
        communities that match your interests.
      </p>

      <div className="mt-10 max-w-2xl flex items-center gap-3 bg-white/5 border border-white/10 rounded-xl px-5 py-4">
        <Search className="text-gray-400" />
        <input
          type="text"
          placeholder="Search people, interests or experiences..."
          className="bg-transparent outline-none flex-1 text-white placeholder:text-gray-500 min-w-0"
        />
      </div>

      <div className="grid md:grid-cols-3 gap-6 mt-12">
        {[
          { icon: Users, title: "Find People", text: "Meet people who share your interests." },
          { icon: MapPin, title: "Discover Places", text: "Explore interesting places and activities." },
          { icon: Compass, title: "New Experiences", text: "Find something different to do." },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="glass-card rounded-2xl p-7">
              <Icon size={30} className="text-violet-400 mb-5" />
              <h3 className="text-xl font-semibold">{item.title}</h3>
              <p className="text-gray-400 mt-3">{item.text}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default Explore;
