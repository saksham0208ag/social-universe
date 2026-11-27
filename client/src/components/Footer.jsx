
import { Globe2, Heart } from "lucide-react";

function Footer() {
  return (
    <footer className="border-t border-white/10 mt-16">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-10">

        <div className="flex flex-col md:flex-row justify-between gap-8">

          <div>
            <div className="flex items-center gap-2">
              <Globe2 size={23} className="text-violet-500" />

              <h3 className="font-bold text-lg">
                SOCIAL<span className="text-violet-500">UNIVERSE</span>
              </h3>
            </div>

            <p className="text-gray-500 text-sm mt-3">
              MEET. EXPLORE. CONNECT. REMEMBER.
            </p>
          </div>

          <div className="flex flex-wrap gap-6 text-sm text-gray-400">
            <a href="#privacy" className="hover:text-white">Privacy</a>
            <a href="#safety" className="hover:text-white">Safety</a>
            <a href="#about" className="hover:text-white">About</a>
            <a href="#contact" className="hover:text-white">Contact</a>
          </div>

        </div>

        <div className="border-t border-white/10 mt-8 pt-6 flex flex-col sm:flex-row justify-between gap-3 text-gray-500 text-xs">
          <p>© 2026 Social Universe. All rights reserved.</p>

          <p className="flex items-center gap-1">
            Built with <Heart size={13} className="text-violet-500" /> for real connections.
          </p>
        </div>

      </div>
    </footer>
  );
}

export default Footer;
