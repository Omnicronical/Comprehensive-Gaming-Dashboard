import { Link } from 'react-router-dom';

export default function LandingPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="glass-card p-8 max-w-4xl w-full">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-white mb-4">Gaming Analytics Dashboard</h1>
          <p className="text-white/80 text-xl">
            Unify your gaming data from all platforms in one beautiful dashboard
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="glass-card p-6">
            <div className="text-3xl mb-3">🎮</div>
            <h3 className="text-xl font-semibold text-white mb-2">Multi-Platform</h3>
            <p className="text-white/70">
              Connect Steam, PlayStation, Xbox, and more in one place
            </p>
          </div>

          <div className="glass-card p-6">
            <div className="text-3xl mb-3">📊</div>
            <h3 className="text-xl font-semibold text-white mb-2">Analytics</h3>
            <p className="text-white/70">
              Track playtime, achievements, and spending across all your games
            </p>
          </div>

          <div className="glass-card p-6">
            <div className="text-3xl mb-3">✨</div>
            <h3 className="text-xl font-semibold text-white mb-2">Beautiful UI</h3>
            <p className="text-white/70">
              Enjoy a stunning Liquid Glass interface inspired by Apple's design
            </p>
          </div>
        </div>

        <div className="flex gap-4 justify-center">
          <Link
            to="/register"
            className="glass-card px-8 py-3 text-white font-semibold hover:bg-white/20 transition-all"
          >
            Get Started
          </Link>
          <Link
            to="/login"
            className="glass-card px-8 py-3 text-white font-semibold hover:bg-white/20 transition-all"
          >
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
