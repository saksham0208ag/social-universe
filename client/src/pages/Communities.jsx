
import { Users, PlusCircle, Heart, Compass } from "lucide-react";

function Communities() {
  return (
    <section className="max-w-7xl mx-auto px-6 lg:px-8 py-20">
      <div className="text-violet-400 flex items-center gap-3 mb-5">
        <Users size={25} />
        COMMUNITIES
      </div>

      <h1 className="text-4xl md:text-5xl font-bold">
        Find your people.
      </h1>

      <p className="text-gray-400 mt-5 max-w-2xl">
        Join communities built around your passions, hobbies and interests.
      </p>

      <button className="primary-button px-6 py-4 rounded-xl mt-9 flex items-center gap-3 font-semibold">
        <PlusCircle size={20} />
        Create Community
      </button>

      <div className="grid md:grid-cols-3 gap-6 mt-14">
        {[
          { icon: Heart, title: "Fitness & Wellness", text: "Stay active and grow together." },
          { icon: Compass, title: "Travel Explorers", text: "Share journeys and discover destinations." },
          { icon: Users, title: "Creative Minds", text: "Connect through art and creativity." },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="glass-card rounded-2xl p-7">
              <Icon size={30} className="text-violet-400 mb-5" />
              <h3 className="text-xl font-semibold">{item.title}</h3>
              <p className="text-gray-400 mt-3">{item.text}</p>
              <button className="text-violet-400 text-sm mt-6">Explore community →</button>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default Communities;
