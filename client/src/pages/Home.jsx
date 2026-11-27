
import { ArrowRight, Compass, Zap, Sparkles, Users } from "lucide-react";
import { Link } from "react-router-dom";

function Home() {
  const features = [
    {
      title: "Explore",
      description: "Discover people, places and experiences around you.",
      icon: Compass,
      path: "/explore",
      color: "text-blue-400",
    },
    {
      title: "The Unplanned",
      description: "Turn spontaneous ideas into real-life experiences.",
      icon: Zap,
      path: "/unplanned",
      color: "text-violet-400",
    },
    {
      title: "Communities",
      description: "Find your people and connect through shared interests.",
      icon: Users,
      path: "/communities",
      color: "text-pink-400",
    },
  ];

  return (
    <div>
      <section className="max-w-7xl mx-auto px-6 lg:px-8 py-24 lg:py-32">
        <div className="max-w-4xl">
          <div className="inline-flex items-center gap-2 bg-violet-500/10 border border-violet-500/20 rounded-full px-4 py-2 text-violet-300 text-sm mb-8">
            <Sparkles size={16} />
            Your world. Your people. Your experiences.
          </div>

          <h1 className="text-5xl md:text-7xl font-bold leading-tight">
            Life happens
            <br />
            <span className="text-violet-500">beyond</span> the screen.
          </h1>

          <p className="text-gray-400 text-lg md:text-xl mt-8 max-w-2xl leading-relaxed">
            Discover new people, explore shared interests and turn
            spontaneous moments into unforgettable memories.
          </p>

          <div className="flex flex-wrap gap-4 mt-10">
            <Link to="/explore" className="primary-button px-7 py-4 rounded-xl font-semibold inline-flex items-center gap-2">
              Explore Experiences <ArrowRight size={18} />
            </Link>

            <Link to="/unplanned" className="border border-white/15 hover:bg-white/5 px-7 py-4 rounded-xl font-semibold">
              Discover The Unplanned
            </Link>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 lg:px-8 pb-24">
        <p className="text-violet-400 uppercase tracking-widest text-sm mb-3">
          Discover Social Universe
        </p>

        <h2 className="text-3xl md:text-4xl font-bold mb-10">
          More than just social networking.
        </h2>

        <div className="grid md:grid-cols-3 gap-6">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <Link to={feature.path} key={feature.title} className="glass-card p-8 rounded-2xl">
                <Icon size={34} className={`${feature.color} mb-6`} />
                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-gray-400 leading-relaxed">{feature.description}</p>
                <div className="text-violet-400 text-sm mt-7 flex items-center gap-2">
                  Discover more <ArrowRight size={16} />
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export default Home;
