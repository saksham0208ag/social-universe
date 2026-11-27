
import { MessageCircle, Search } from "lucide-react";

function Chats() {
  return (
    <section className="max-w-7xl mx-auto px-6 lg:px-8 py-20">
      <div className="text-violet-400 flex items-center gap-3 mb-5">
        <MessageCircle size={25} />
        CHATS
      </div>

      <h1 className="text-4xl md:text-5xl font-bold">
        Every connection starts somewhere.
      </h1>

      <p className="text-gray-400 mt-5">
        Your conversations and new connections will live here.
      </p>

      <div className="glass-card rounded-2xl p-12 mt-12 text-center max-w-2xl mx-auto">
        <MessageCircle size={45} className="text-violet-400 mx-auto mb-6" />

        <h2 className="text-2xl font-semibold">Your conversations await.</h2>

        <p className="text-gray-400 mt-4">
          Connect with people, join activity conversations and build
          meaningful friendships.
        </p>
      </div>
    </section>
  );
}

export default Chats;
