import { Link } from "react-router-dom";

const Home = () => {
  return (
    <div className="bg-gradient-to-br from-indigo-50 via-white to-purple-50 min-h-screen flex flex-col">
      
      {/* Hero Section */}
      <section className="flex flex-col items-center text-center px-6 py-20 relative overflow-hidden">
        
        {/* Floating Glow Effect */}
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse"></div>
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-indigo-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse"></div>

        {/* Logo / Branding */}
        <h1 className="text-5xl md:text-6xl font-extrabold text-gray-800 z-10">
          Welcome to <span className="text-purple-600">Pay </span><span className="text-yellow-300">Z</span>
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-gray-600 z-10">
          The future of money is here. Simple, secure, and borderless.  
          Make payments, send money, and grow globally — all in one app.
        </p>

        {/* CTA */}
        <div className="mt-8 flex space-x-4 z-10">
          <Link to="/signup">
            <button className="bg-purple-600 text-white px-6 py-3 rounded-xl text-lg font-semibold shadow-lg hover:bg-purple-700 transition">
              Get Started
            </button>
          </Link>
        </div>

        
      </section>

      {/* Features Section - Diagonal Split */}
      <section className="relative py-24 bg-white">
        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-r from-purple-100 to-indigo-100 transform -skew-y-3"></div>
        
        <div className="relative max-w-6xl mx-auto grid md:grid-cols-3 gap-10 px-6">
          
          <div className="p-8 bg-gradient-to-br from-purple-50 to-indigo-50 rounded-2xl shadow-md hover:shadow-xl transition">
            <h3 className="text-2xl font-bold text-gray-800">⚡ Instant Pay</h3>
            <p className="mt-3 text-gray-600">Send and receive payments instantly with zero delays.</p>
          </div>

          <div className="p-8 bg-gradient-to-br from-purple-50 to-indigo-50 rounded-2xl shadow-md hover:shadow-xl transition">
            <h3 className="text-2xl font-bold text-gray-800">🔒 End-to-End Security</h3>
            <p className="mt-3 text-gray-600">Bank-grade encryption keeps your money and data safe.</p>
          </div>

          <div className="p-8 bg-gradient-to-br from-purple-50 to-indigo-50 rounded-2xl shadow-md hover:shadow-xl transition">
            <h3 className="text-2xl font-bold text-gray-800">🌍 Multi-Currency</h3>
            <p className="mt-3 text-gray-600">Pay and accept in over 100 currencies worldwide.</p>
          </div>

        </div>
      </section>

    </div>
  );
};

export default Home;
