
import { UserCircle, MapPin, Award, Users, Camera } from "lucide-react";

function Profile() {
  return (
    <section className="max-w-7xl mx-auto px-6 lg:px-8 py-20">
      <div className="text-violet-400 flex items-center gap-3 mb-5">
        <UserCircle size={25} />
        SOCIAL PASSPORT
      </div>

      <h1 className="text-4xl md:text-5xl font-bold">
        Your story. Your experiences.
      </h1>

      <p className="text-gray-400 mt-5 max-w-2xl">
        Your interests, connections, communities and memories,
        all in one place.
      </p>

      <div className="glass-card rounded-3xl p-8 md:p-12 mt-12">
        <div className="flex flex-col md:flex-row items-center gap-6">
          <div className="w-24 h-24 rounded-full bg-violet-600/20 flex items-center justify-center">
            <UserCircle size={55} className="text-violet-400" />
          </div>

          <div className="text-center md:text-left">
            <h2 className="text-2xl font-bold">Your Social Passport</h2>
            <p className="text-gray-400 mt-2">
              Your profile journey starts here.
            </p>
            <div className="flex items-center justify-center md:justify-start gap-2 text-gray-500 text-sm mt-3">
              <MapPin size={15} /> Location not added
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12">
          {[
            { icon: Users, title: "Connections" },
            { icon: Award, title: "Social Karma" },
            { icon: Camera, title: "Memories" },
            { icon: MapPin, title: "Experiences" },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="bg-white/5 rounded-xl p-5 text-center">
                <Icon size={25} className="text-violet-400 mx-auto mb-3" />
                <p className="text-sm font-medium">{item.title}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default Profile;
